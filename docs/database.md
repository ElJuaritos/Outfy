# Outfy — Base de datos (Supabase)

> **Estado:** esquema inicial aplicado.  
> **Proyecto:** MCP `user-supabase_outfy` · ref `eprfaagxbrnnztuahveg`

Ver también [supabase.md](./supabase.md) para configuración del proyecto y MCP.

## Resumen

Base de datos **Postgres** en Supabase con **RLS** en todas las tablas (`auth.uid() = user_id`). Tres tablas core para el MVP: prendas, outfits generados y feedback like/dislike.

Migración aplicada: `supabase/migrations/20250726214000_create_core_tables.sql`

## Diagrama ER

```mermaid
erDiagram
  auth_users ||--o{ garments : owns
  auth_users ||--o{ outfits : owns
  auth_users ||--o{ outfit_feedback : gives
  outfits ||--o{ outfit_feedback : receives

  garments {
    uuid id PK
    uuid user_id FK
    text image_url
    text tipo
    text_array colores
    text temporada
    text estilo
    timestamptz created_at
  }

  outfits {
    uuid id PK
    uuid user_id FK
    uuid_array garment_ids
    jsonb contexto
    text explicacion
    timestamptz created_at
  }

  outfit_feedback {
    uuid id PK
    uuid outfit_id FK
    uuid user_id FK
    boolean liked
    timestamptz created_at
  }
```

## Tablas

### `garments`

Prendas del clóset personal.

| Columna | Tipo | Nullable | Default | Descripción |
|---------|------|----------|---------|-------------|
| `id` | `uuid` | NO | `gen_random_uuid()` | PK |
| `user_id` | `uuid` | NO | — | FK → `auth.users(id)` ON DELETE CASCADE |
| `image_url` | `text` | SÍ | — | URL en Storage o externa |
| `tipo` | `text` | SÍ | — | Categoría (camisa, pantalón, etc.) |
| `colores` | `text[]` | NO | `'{}'` | Colores detectados o manuales |
| `temporada` | `text` | SÍ | — | verano, invierno, todo el año… |
| `estilo` | `text` | SÍ | — | casual, formal, deportivo… |
| `created_at` | `timestamptz` | NO | `now()` | Alta |

**Índices:** `garments_user_id_idx`

### `outfits`

Combinaciones generadas por IA o guardadas manualmente.

| Columna | Tipo | Nullable | Default | Descripción |
|---------|------|----------|---------|-------------|
| `id` | `uuid` | NO | `gen_random_uuid()` | PK |
| `user_id` | `uuid` | NO | — | FK → `auth.users(id)` ON DELETE CASCADE |
| `garment_ids` | `uuid[]` | NO | `'{}'` | IDs de prendas incluidas |
| `contexto` | `jsonb` | NO | `'{}'` | Clima, ocasión, hora del día |
| `explicacion` | `text` | SÍ | — | Texto explicativo de la IA |
| `created_at` | `timestamptz` | NO | `now()` | Alta |

**Índices:** `outfits_user_id_idx`

**Ejemplo de `contexto`:**

```json
{
  "clima": { "temperatura_c": 22, "condicion": "soleado" },
  "ocasion": "trabajo",
  "hora": "mañana"
}
```

### `outfit_feedback`

Like / dislike sobre un outfit propuesto.

| Columna | Tipo | Nullable | Default | Descripción |
|---------|------|----------|---------|-------------|
| `id` | `uuid` | NO | `gen_random_uuid()` | PK |
| `outfit_id` | `uuid` | NO | — | FK → `outfits(id)` ON DELETE CASCADE |
| `user_id` | `uuid` | NO | — | FK → `auth.users(id)` ON DELETE CASCADE |
| `liked` | `boolean` | NO | — | `true` = like, `false` = dislike |
| `created_at` | `timestamptz` | NO | `now()` | Alta |

**Índices:** `outfit_feedback_outfit_id_idx`, `outfit_feedback_user_id_idx`  
**Unique:** `(outfit_id, user_id)` — un feedback por outfit y usuario

## Row Level Security

Todas las tablas tienen RLS **habilitado**.

| Tabla | SELECT | INSERT | UPDATE | DELETE |
|-------|--------|--------|--------|--------|
| `garments` | `auth.uid() = user_id` | `WITH CHECK` igual | USING + WITH CHECK | USING |
| `outfits` | idem | idem | idem | idem |
| `outfit_feedback` | idem | + outfit pertenece al usuario | idem | idem |

Políticas de `outfit_feedback` en INSERT/UPDATE verifican que el `outfit_id` referenciado pertenezca al mismo `user_id`.

## Auth

| Modo MVP | Detalle |
|----------|---------|
| Anónimo | `signInAnonymously()` — un usuario persistente en el dispositivo |
| Habilitación | Dashboard → Authentication → Providers → **Anonymous sign-ins** ON |
| Código | `lib/supabase/auth.ts` → `ensureAnonymousSession()` |

Email/password u OAuth se pueden añadir después sin cambiar el esquema (misma columna `user_id`).

## Storage (pendiente)

| Bucket | Uso |
|--------|-----|
| `garment-images` | Fotos `{user_id}/{garment_id}.jpg` con RLS por path |

## PowerSync (offline-first)

### Flujo

```mermaid
sequenceDiagram
  participant App
  participant SQLite as SQLite local
  participant PS as PowerSync Service
  participant SB as Supabase Postgres

  App->>SQLite: INSERT/SELECT (offline OK)
  SQLite->>PS: Upload queue al reconectar
  PS->>SB: Replica WAL (download)
  App->>SB: uploadData vía supabase-js (writes)
```

### Esquema local (`lib/powersync/schema.ts`)

Espejo de las tablas Supabase. Tipos SQLite: `text` para strings, JSON y arrays; `integer` para booleanos.

| Tabla local | Columnas sincronizadas |
|-------------|------------------------|
| `garments` | `user_id`, `image_url`, `tipo`, `colores`, `temporada`, `estilo`, `created_at` |
| `outfits` | `user_id`, `garment_ids`, `contexto`, `explicacion`, `created_at` |
| `outfit_feedback` | `outfit_id`, `user_id`, `liked`, `created_at` |

PowerSync añade `id` (text) automáticamente en cliente.

### Sync rules (`powersync/sync-rules.yaml`)

```yaml
config:
  edition: 3
streams:
  user_wardrobe:
    auto_subscribe: true
    queries:
      - SELECT * FROM garments WHERE user_id = auth.user_id()
      - SELECT * FROM outfits WHERE user_id = auth.user_id()
      - SELECT * FROM outfit_feedback WHERE user_id = auth.user_id()
```

Legacy alternativa: `powersync/sync-rules-legacy.yaml`.

### Backend Supabase

| Migración | Contenido |
|-----------|-----------|
| `20250726214000_create_core_tables.sql` | Tablas + RLS |
| `20250726220000_powersync_publication_grants.sql` | Grants `authenticated` + publicación `powersync` |

### Servicios en app

| Módulo | Uso |
|--------|-----|
| `features/wardrobe/services/garment-service.ts` | CRUD sobre SQLite local |
| `features/wardrobe/hooks/use-garments.ts` | `useQuery` reactivo PowerSync |
| `lib/powersync/connector.ts` | JWT Supabase + upload CRUD |

### Checklist PowerSync

- [x] Esquema cliente + conector
- [x] Sync rules en repo
- [x] Publicación `powersync` en Supabase
- [ ] Instancia PowerSync Cloud conectada a Supabase
- [ ] Sync rules desplegadas en dashboard
- [ ] `EXPO_PUBLIC_POWERSYNC_URL` en `.env`
- [ ] Dev build (`npx expo run:android` / `run:ios`)

## Migraciones

| Archivo | Descripción |
|---------|-------------|
| `20250726214000_create_core_tables.sql` | Tablas iniciales + RLS |
| `20250726220000_powersync_publication_grants.sql` | Grants authenticated + publicación PowerSync |

## Tipos TypeScript

Definidos en `lib/supabase/database.types.ts`. Regenerar con MCP `generate_typescript_types` en **`user-supabase_outfy`** cuando el esquema cambie.

## Referencias

- [supabase.md](./supabase.md) — MCP, PowerSync setup y env vars
- [architecture.md](./architecture.md) — flujo app ↔ Supabase ↔ PowerSync
- [product.md](./product.md) — entidades derivadas del MVP
