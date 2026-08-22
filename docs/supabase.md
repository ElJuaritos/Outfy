# Supabase — Proyecto Outfy

> **Usar exclusivamente el MCP `user-supabase_outfy`.**  
> No usar `user-supabase_habannas`, `user-supabase2` ni `user-supabase_texo`.

| Dato | Valor |
|------|-------|
| MCP server | `user-supabase_outfy` |
| Project ref | `eprfaagxbrnnztuahveg` |
| API URL | `https://eprfaagxbrnnztuahveg.supabase.co` |
| Migraciones locales | `supabase/migrations/` |
| Edge Functions | `supabase/functions/` |

## Variables de entorno

Copia `.env.example` → `.env` y completa la anon key desde el dashboard o vía MCP `get_publishable_keys` en **`user-supabase_outfy`**.

```bash
EXPO_PUBLIC_SUPABASE_URL=https://eprfaagxbrnnztuahveg.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=<anon_key>
```

## Edge Functions (IA — Gemini)

| Función | Propósito | Secret requerido |
|---------|-----------|------------------|
| `classify-garment` | Clasificar prenda desde imagen base64 | `GEMINI_API_KEY` |
| `generate-outfit` | Generar outfit desde catálogo + contexto | `GEMINI_API_KEY` |
| `get-weather` | Clima actual por coordenadas (Open-Meteo) | — |

Modelo Gemini actual en Edge Functions: **`gemini-3.6-flash`**.

Configura el secret en Supabase Dashboard → Project Settings → Edge Functions → Secrets:

```bash
GEMINI_API_KEY=AIza...
```

La app **nunca** llama a Gemini directamente; usa `supabase.functions.invoke()`.

## Auth

- Email / password (registro e inicio de sesión).
- Alcance: círculo cerrado (fundador + amigos); registro abierto en la app.
- Habilitar en dashboard: **Authentication → Providers → Email**.
- Para pruebas rápidas: **Confirm email = OFF**.
- Flujo app: login/register → onboarding (género) → preferencias → home.
- Recuperación de contraseña: deep link `outfy://reset-password`.
- Cierre de sesión desde **Perfil**.

## Operaciones con MCP

| Tarea | Tool MCP | Server |
|-------|----------|--------|
| Aplicar DDL | `apply_migration` | `user-supabase_outfy` |
| Consultar datos | `execute_sql` | `user-supabase_outfy` |
| Ver tablas | `list_tables` | `user-supabase_outfy` |
| Tipos TS | `generate_typescript_types` | `user-supabase_outfy` |
| Logs / seguridad | `get_advisors` | `user-supabase_outfy` |

## Cliente en la app

```typescript
import { supabase } from "@/lib/supabase";
import { authService } from "@/features/auth/services/auth-service";
```

Ver `lib/supabase/client.ts` y `lib/supabase/auth.ts`.
