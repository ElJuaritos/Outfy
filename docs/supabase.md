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
EXPO_PUBLIC_POWERSYNC_URL=https://<instance>.powersync.journeyapps.com
```

## PowerSync (offline-first)

| Recurso | Ubicación |
|---------|-----------|
| Esquema SQLite local | `lib/powersync/schema.ts` |
| Conector Supabase | `lib/powersync/connector.ts` |
| Sync rules | `powersync/sync-rules.yaml` |
| Publicación Postgres | migración `20250726220000_powersync_publication_grants.sql` |

### Setup PowerSync Cloud (una vez)

1. Crear instancia en [PowerSync Dashboard](https://dashboard.powersync.com/).
2. Conectar a Supabase (`user-supabase_outfy`) con usuario `powersync_role` (SQL abajo).
3. **Client Auth → Use Supabase Auth** → Save and Deploy.
4. Copiar `powersync/sync-rules.yaml` al dashboard → Validate → Deploy.
5. Pegar URL de instancia en `EXPO_PUBLIC_POWERSYNC_URL`.

```sql
-- SQL Editor en Supabase (user-supabase_outfy)
CREATE ROLE powersync_role WITH REPLICATION BYPASSRLS LOGIN PASSWORD '<password_seguro>';
GRANT SELECT ON ALL TABLES IN SCHEMA public TO powersync_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO powersync_role;
GRANT SELECT ON public.garments, public.outfits, public.outfit_feedback TO powersync_role;
```

### App móvil

- SQLite: `@journeyapps/react-native-quick-sqlite` + `@powersync/react-native@1.35.x`
- **Requiere dev build** (no Expo Go — módulo nativo).
- Provider: `components/providers/PowerSyncProvider.tsx` (auth anónima + `connect()`).

## Edge Functions (IA — Anthropic)

| Función | Propósito | Secret requerido |
|---------|-----------|------------------|
| `classify-garment` | Clasificar prenda desde imagen base64 | `ANTHROPIC_API_KEY` |
| `generate-outfit` | Generar outfit desde catálogo + contexto | `ANTHROPIC_API_KEY` |

Configura el secret en Supabase Dashboard → Project Settings → Edge Functions → Secrets:

```bash
ANTHROPIC_API_KEY=sk-ant-...
```

La app **nunca** llama a Anthropic directamente; usa `supabase.functions.invoke()`.

## Auth (MVP)

- Modo **anónimo** para un solo usuario en desarrollo personal.
- Habilitar en dashboard: **Authentication → Providers → Anonymous sign-ins**.
- En app: `authService.ensureSession()` → `supabase.auth.signInAnonymously()`.

## Operaciones con MCP

| Tarea | Tool MCP | Server |
|-------|----------|--------|
| Aplicar DDL | `apply_migration` | `user-supabase_outfy` |
| Consultar datos | `execute_sql` | `user-supabase_outfy` |
| Ver tablas | `list_tables` | `user-supabase_outfy` |
| Tipos TS | `generate_typescript_types` | `user-supabase_outfy` |
| Logs / seguridad | `get_logs`, `get_advisors` | `user-supabase_outfy` |

## Cliente en la app

```typescript
import { supabase, ensureAnonymousSession } from "@/lib/supabase";
```

Ver `lib/supabase/client.ts` y `lib/supabase/auth.ts`.
