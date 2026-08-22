-- Limpieza: PowerSync nunca se activó en producción.
-- Los GRANTs a `authenticated` de 20250726220000 siguen siendo necesarios
-- para el acceso directo actual (Supabase + React Query).

DROP PUBLICATION IF EXISTS powersync;
