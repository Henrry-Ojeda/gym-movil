-- 1. LIMPIEZA DE BASURA
-- Borramos las rutinas individuales creadas por el error anterior
DELETE FROM public.routines 
WHERE title = 'DESCANSO' 
AND is_template = false -- Solo borramos las copias personales, no los templates existentes
AND description = 'Día de recuperación asignado por defecto.';

-- Eliminar el trigger problemático si sigue vivo
DROP TRIGGER IF EXISTS on_auth_user_created_schedule ON public.profiles;
DROP FUNCTION IF EXISTS public.handle_new_user_schedule;

-- 2. CREACIÓN DE TEMPLATES GLOBALES DE DESCANSO
-- Creamos 7 templates únicos, uno para cada día, para que aparezcan en el selector
DO $$
DECLARE
  days_of_week text[] := ARRAY['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  day_name text;
  admin_user_id uuid;
BEGIN
  -- Buscar un ID de admin para asignar la creación
  SELECT id INTO admin_user_id FROM public.profiles WHERE role = 'admin' LIMIT 1;
  
  -- Si no hay admin, usamos fallback (opcional)
  IF admin_user_id IS NOT NULL THEN
    FOREACH day_name IN ARRAY days_of_week
    LOOP
      -- Verificar si ya existe un TEMPLATE de DESCANSO para ese día (para no duplicar)
      IF NOT EXISTS (
          SELECT 1 FROM public.routines 
          WHERE title = 'DESCANSO' 
          AND is_template = true 
          AND day_of_week = day_name
      ) THEN
          INSERT INTO public.routines (
            title,
            description,
            client_id, -- Templates suelen tener client_id NULL
            admin_id,
            day_of_week,
            is_template,
            level_id, -- NULL = Abierto para todos
            created_at
          ) VALUES (
            'DESCANSO',
            'Plantilla de recuperación.',
            NULL, -- Es global
            admin_user_id,
            day_name,
            true, -- ES TEMPLATE
            NULL, -- ES OPEN (Aparece para todos los usuarios en el selector)
            now()
          );
      END IF;
    END LOOP;
  ELSE
    RAISE NOTICE 'No se encontró admin para crear los templates.';
  END IF;
END $$;
