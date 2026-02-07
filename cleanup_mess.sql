-- 1. Eliminar el trigger y la función para detener la creación automática
DROP TRIGGER IF EXISTS on_auth_user_created_schedule ON public.profiles;
DROP FUNCTION IF EXISTS public.handle_new_user_schedule;

-- 2. Eliminar las rutinas "basura" creadas por el script anterior
-- Borramos solo las que se llaman 'DESCANSO' y tienen la descripción específica que pusimos
DELETE FROM public.routines 
WHERE title = 'DESCANSO' 
AND description = 'Día de recuperación asignado por defecto.';

-- Mensaje de confirmación (solo para el log de supabase)
DO $$
BEGIN
  RAISE NOTICE 'Limpieza completada. Trigger eliminado y rutinas de descanso borradas.';
END $$;
