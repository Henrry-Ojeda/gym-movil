-- 1. LIMPIEZA DE LOS "DESCANSO" DUPLICADOS GENERADOS ANTES
-- Borramos los templates genéricos que creamos en el paso anterior y que ensucian la lista
DELETE FROM public.routines 
WHERE title = 'DESCANSO' 
AND is_template = true 
AND description = 'Plantilla de recuperación.';

-- 2. CREACIÓN DE TEMPLATES NOMBRADOS POR DÍA
-- Ahora creamos uno específico para cada día, ej: "DESCANSO - LUNES"
DO $$
DECLARE
  days_of_week text[] := ARRAY['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  day_name text;
  admin_user_id uuid;
BEGIN
  -- Buscar un ID de admin
  SELECT id INTO admin_user_id FROM public.profiles WHERE role = 'admin' LIMIT 1;
  
  IF admin_user_id IS NOT NULL THEN
    FOREACH day_name IN ARRAY days_of_week
    LOOP
      -- Crear rutinas con nombre COMPUESTO (ej: DESCANSO - SABADO)
      -- Esto permite identificarlas en la lista desplegable del panel web
      IF NOT EXISTS (
          SELECT 1 FROM public.routines 
          WHERE title = 'DESCANSO - ' || upper(day_name)
          AND is_template = true 
      ) THEN
          INSERT INTO public.routines (
            title,
            description,
            client_id, 
            admin_id,
            day_of_week,
            is_template,
            level_id, -- NULL = Abierto para todos
            created_at
          ) VALUES (
            'DESCANSO - ' || upper(day_name), -- Ej: DESCANSO - SABADO
            'Plantilla de recuperación para ' || day_name,
            NULL, 
            admin_user_id,
            day_name,
            true, 
            NULL, 
            now()
          );
      END IF;
    END LOOP;
  ELSE
    RAISE NOTICE 'No se encontró admin para crear los templates.';
  END IF;
END $$;
