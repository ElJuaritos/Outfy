# Outfy — Base de datos (Supabase)

> **Estado:** esquema aplicado.  
> **Proyecto:** MCP `user-supabase_outfy` · ref `eprfaagxbrnnztuahveg`

Ver también [supabase.md](./supabase.md) para configuración del proyecto y MCP.

## Resumen

Base de datos **Postgres** en Supabase con **RLS** en todas las tablas. Modo **online-only**: la app consulta Supabase directamente vía React Query (sin sync offline).

Cada usuario (`auth.users`) tiene su propio clóset aislado por `user_id`. Crítico para el círculo cerrado de varios amigos.

## Diagrama ER

```mermaid
erDiagram
  auth_users ||--o| profiles : has
  auth_users ||--o{ garments : owns
  auth_users ||--o{ outfits : owns
  auth_users ||--o{ outfit_feedback : gives
  outfits ||--o{ outfit_feedback : receives

  profiles {
    uuid id PK
    text genero
    text_array estilos
    text_array tonos_favoritos
    text talla
    timestamptz created_at
    timestamptz updated_at
  }

  garments {
    uuid id PK
    uuid user_id FK
    text image_url
    text tipo
    text_array colores
    text temporada
    text estilo
    text fit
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

### `profiles`

Preferencias de onboarding y perfil (1:1 con `auth.users`).

| Columna | Tipo | Descripción |
|---------|------|-------------|
| `id` | `uuid` PK | FK → `auth.users(id)` |
| `genero` | `text` | `mujer` \| `hombre` |
| `estilos` | `text[]` | Estilos favoritos |
| `tonos_favoritos` | `text[]` | Tonos de color |
| `talla` | `text` | XS–XL |
| `created_at` / `updated_at` | `timestamptz` | Auditoría |

RLS: `auth.uid() = id`.

### `garments`

Prendas del clóset personal.

| Columna | Tipo | Nullable | Default | Descripción |
|---------|------|----------|---------|-------------|
| `id` | `uuid` | NO | `gen_random_uuid()` | PK |
| `user_id` | `uuid` | NO | — | FK → `auth.users(id)` ON DELETE CASCADE |
| `image_url` | `text` | SÍ | — | URL en Storage |
| `tipo` | `text` | SÍ | — | Categoría (camisa, pantalón, etc.) |
| `colores` | `text[]` | NO | `'{}'` | Colores detectados o manuales |
| `temporada` | `text` | SÍ | — | verano, invierno… |
| `estilo` | `text` | SÍ | — | casual, formal… |
| `fit` | `text` | SÍ | — | skinny, normal, oversize |
| `created_at` | `timestamptz` | NO | `now()` | Alta |

**Índices:** `garments_user_id_idx`

### `outfits`

Combinaciones generadas por IA.

| Columna | Tipo | Nullable | Default | Descripción |
|---------|------|----------|---------|-------------|
| `id` | `uuid` | NO | `gen_random_uuid()` | PK |
| `user_id` | `uuid` | NO | — | FK → `auth.users(id)` ON DELETE CASCADE |
| `garment_ids` | `uuid[]` | NO | `'{}'` | IDs de prendas incluidas |
| `contexto` | `jsonb` | NO | `'{}'` | Clima, ocasión, hora |
| `explicacion` | `text` | SÍ | — | Texto explicativo de la IA |
| `created_at` | `timestamptz` | NO | `now()` | Alta |

**Índices:** `outfits_user_id_idx`

### `outfit_feedback`

Like / dislike sobre un outfit.

| Columna | Tipo | Descripción |
|---------|------|-------------|
| `id` | `uuid` PK | |
| `outfit_id` | `uuid` FK | → `outfits(id)` |
| `user_id` | `uuid` FK | → `auth.users(id)` |
| `liked` | `boolean` | `true` = like |
| `created_at` | `timestamptz` | Alta |

**Unique:** `(outfit_id, user_id)`

## Row Level Security

Todas las tablas tienen RLS **habilitado**.

| Tabla | Política base |
|-------|---------------|
| `profiles` | `auth.uid() = id` |
| `garments` | `auth.uid() = user_id` |
| `outfits` | `auth.uid() = user_id` |
| `outfit_feedback` | `auth.uid() = user_id` + outfit del mismo usuario |

## Auth

| Modo | Detalle |
|------|---------|
| Email/password | Registro e inicio de sesión — círculo cerrado |
| Recuperación | Deep link `outfy://reset-password` |
| Flujo app | register/login → onboarding → preferencias → home |

Código: `lib/supabase/auth.ts`, `features/auth/services/auth-service.ts`.

## Storage

| Bucket | Uso |
|--------|-----|
| `garment-images` | Fotos `{user_id}/{garment_id}.jpg` con RLS por path |

## Servicios en app

| Módulo | Uso |
|--------|-----|
| `features/wardrobe/services/garment-service.ts` | CRUD directo a Supabase |
| `features/wardrobe/hooks/use-garments.ts` | React Query + filtros Zustand |
| `lib/react-query/client.ts` | Caché e invalidación |

## Migraciones

| Archivo | Descripción |
|---------|-------------|
| `20250726214000_create_core_tables.sql` | Tablas core + RLS |
| `20250726220000_powersync_publication_grants.sql` | Grants `authenticated` (requeridos para acceso directo) |
| `20250726230000_garment_images_storage.sql` | Bucket Storage |
| `20250728000000_create_profiles.sql` | Tabla profiles |
| `20260728140000_profiles_add_preferences.sql` | estilos, tonos, talla |
| `20260728150000_garments_add_fit.sql` | Columna fit |
| `20260730120000_drop_powersync_publication.sql` | Limpieza publicación PowerSync (nunca usada) |

## Tipos TypeScript

Definidos en `lib/supabase/database.types.ts`. Regenerar con MCP `generate_typescript_types` en **`user-supabase_outfy`** cuando el esquema cambie.

## Referencias

- [supabase.md](./supabase.md) — MCP y env vars
- [architecture.md](./architecture.md) — flujo app ↔ Supabase
- [product.md](./product.md) — entidades del MVP
