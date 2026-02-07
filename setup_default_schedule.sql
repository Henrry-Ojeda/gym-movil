-- 1. Función para inicializar la semana de descanso
CREATE OR REPLACE FUNCTION public.handle_new_user_schedule()
RETURNS TRIGGER AS $$
DECLARE
  days_of_week text[] := ARRAY['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  day_name text;
BEGIN
  -- Iteramos por cada día de la semana
  FOREACH day_name IN ARRAY days_of_week
  LOOP
    INSERT INTO public.routines (
      title,
      description,
      client_id,
      day_of_week,
      is_template,
      created_at
    ) VALUES (
      'DESCANSO', -- Título clave que la App reconoce como Día de Recuperación
      'Día de recuperación asignado por defecto.',
      NEW.id, -- ID del nuevo usuario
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

-- 3. (OPCIONAL) Script de migración para usuarios ACTUALES que no tengan rutinas
-- Esto rellenará los huecos para usuarios como Jose
DO $$
DECLARE
  user_rec RECORD;
  days_of_week text[] := ARRAY['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  day_name text;
  routine_exists boolean;
BEGIN
  FOR user_rec IN SELECT id FROM public.profiles
  LOOP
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
          day_of_week,
          is_template,
          created_at
        ) VALUES (
          'DESCANSO',
          'Día de recuperación asignado por defecto.',
          user_rec.id,
          day_name,
          false,
          now()
        );
      END IF;
    END LOOP;
  END LOOP;
END;
$$;
