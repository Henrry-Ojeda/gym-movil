-- 1. Función para inicializar la semana de descanso
CREATE OR REPLACE FUNCTION public.handle_new_user_schedule()
RETURNS TRIGGER AS $$
DECLARE
  days_of_week text [] := ARRAY ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  day_name text;
  admin_user_id uuid;
BEGIN
  -- Buscar un ID de administrador para asignar como creador de la rutina
  SELECT id INTO admin_user_id FROM public.profiles WHERE role = 'admin' LIMIT 1;
  
  -- Si no hay admin, usamos uno de respaldo o fallamos controlado (asumimos que existe admin)
  IF admin_user_id IS NULL THEN
      -- Fallback: intentar usar el propio usuario si no hay admins (extremo), o lanzar error
      -- Para evitar error, usamos el propio ID del usuario temporalmente si no hay otra opcion
      admin_user_id := NEW.id; 
  END IF;

  -- Iteramos por cada día de la semana
  FOREACH day_name IN ARRAY days_of_week
  LOOP
    INSERT INTO public.routines (
      title,
      description,
      client_id,
      admin_id, -- <--- AÑADIDO
      day_of_week,
      is_template,
      created_at
    ) VALUES (
      'DESCANSO',
      'Día de recuperación asignado por defecto.',
      NEW.id, -- ID del nuevo usuario
      admin_user_id, -- <--- ID DEL ADMIN
      day_name,
      false,
      now()
    );
  END LOOP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Trigger que se dispara al crear un usuario en profiles
DROP TRIGGER IF EXISTS on_auth_user_created_schedule ON public.profiles;
CREATE TRIGGER on_auth_user_created_schedule
  AFTER INSERT ON public.profiles
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user_schedule();

-- 3. (OPCIONAL) Script de migración para usuarios ACTUALES
DO $$
DECLARE
  user_rec RECORD;
  days_of_week text [] := ARRAY ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  day_name text;
  routine_exists boolean;
  admin_user_id uuid;
BEGIN
  -- Buscar admin ID una sola vez
  SELECT id INTO admin_user_id FROM public.profiles WHERE role = 'admin' LIMIT 1;
  
  IF admin_user_id IS NULL THEN
     RAISE NOTICE 'No se encontró ningún usuario con role=admin. Se usará el ID del propio cliente como admin_id temporalmente.';
  END IF;

  FOR user_rec IN SELECT id FROM public.profiles
  LOOP
    -- Si no encontramos admin global, usamos el ID del usuario actual como fallback por seguridad
    IF admin_user_id IS NULL THEN
        admin_user_id := user_rec.id;
    END IF;

    FOREACH day_name IN ARRAY days_of_week
    LOOP
      -- Verificar si ya tiene rutina ese día
      SELECT EXISTS (
        SELECT 1 FROM public.routines 
        WHERE client_id = user_rec.id AND day_of_week = day_name
      ) INTO routine_exists;

      -- Si no tiene rutina, le creamos la de DESCANSO
      IF NOT routine_exists THEN
        INSERT INTO public.routines (
          title,
          description,
          client_id,
          admin_id, -- <--- AÑADIDO
          day_of_week,
          is_template,
          created_at
        ) VALUES (
          'DESCANSO',
          'Día de recuperación asignado por defecto.',
          user_rec.id, 
          admin_user_id, -- <--- ID DEL ADMIN
          day_name,
          false,
          now()
        );
      END IF;
    END LOOP;
  END LOOP;
END;
$$;
