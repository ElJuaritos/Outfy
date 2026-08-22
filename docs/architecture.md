# Outfy — Arquitectura

## Visión general

Outfy es una app **solo mobile** (Expo + React Native) organizada en **capas feature-first**. La UI y la navegación viven en `app/`; la lógica de negocio en `features/`; la infraestructura compartida en `lib/`.

Alcance: **círculo cerrado** (fundador + uno o dos amigos). Cada usuario tiene su propio clóset aislado por RLS.

```mermaid
flowchart TB
  subgraph mobile [App móvil — Expo]
    Router[Expo Router — app/]
    Features[Features — dominio]
    Components[Components — UI reutilizable]
    Stores[Stores — Zustand]
    Router --> Features
    Router --> Components
    Features --> Components
    Features --> Stores
  end

  subgraph backend [Backend]
    Supabase[(Supabase — Postgres + Auth + Storage)]
    Edge[Edge Functions — IA y secretos]
  end

  Features --> Supabase
  Features --> Edge
  Edge --> Supabase
```

## Estructura de carpetas

```
outfy/
├── app/                      # Rutas Expo Router — solo UI y navegación
│   ├── (auth)/               # Login, registro, recuperación
│   └── (tabs)/               # Pantallas autenticadas
├── features/                 # Lógica de negocio por dominio
│   ├── auth/
│   ├── wardrobe/             # CRUD clóset
│   ├── outfit-generator/     # Combinaciones con IA
│   ├── vision/               # Clasificación desde foto
│   └── weather/              # Contexto climático
├── components/               # UI sin lógica de dominio
│   ├── closet/
│   ├── outfit/
│   └── camera/
├── lib/
│   ├── supabase/             # Cliente Supabase
│   └── theme/                # Paleta y tokens visuales
├── hooks/                    # Hooks globales
├── stores/                   # Estado global (Zustand)
└── supabase/
    ├── migrations/           # Schema SQL + RLS
    └── functions/            # Edge Functions
```

Cada feature incluye:

```
features/<dominio>/
├── services/     # Llamadas a APIs y Supabase
├── hooks/        # Lógica reactiva del dominio
├── types.ts      # Tipos del dominio
└── constants.ts  # Constantes y enums
```

## Flujo de la app

### 1. Navegación — Expo Router (`app/`)

- File-based routing: cada archivo en `app/` es una ruta.
- Los layouts (`_layout.tsx`) definen stacks o tabs por grupo.
- Las pantallas **orquestan**: renderizan componentes y delegan en hooks de `features/`.
- **No** contienen lógica de negocio ni queries directas a la base de datos.

### 2. Dominio — Features (`features/`)

| Feature | Responsabilidad |
|---------|-----------------|
| `auth` | Sesión, registro, recuperación de contraseña |
| `wardrobe` | CRUD de prendas del clóset |
| `outfit-generator` | Generación de outfits con IA + contexto |
| `vision` | Clasificación de prendas desde cámara/galería |
| `weather` | Clima actual para contextualizar outfits |

Flujo típico de una pantalla:

```
app/(tabs)/generate.tsx
  → useGenerateOutfit()          [features/outfit-generator/hooks]
    → outfitService.generate()   [features/outfit-generator/services]
      → supabase.functions.invoke('generate-outfit')
      → supabase.from('garments') para leer prendas
```

### 3. Datos — Supabase (online-only)

**Supabase** es la fuente de verdad:

- **Postgres** — tablas con RLS por `user_id` (cada amigo ve solo sus datos)
- **Auth** — email/password, registro abierto al círculo cerrado
- **Storage** — fotos de prendas
- **Edge Functions** — operaciones con secretos (Gemini, `service_role`)
- **React Query** — caché en memoria en el cliente

El cliente mobile **nunca** usa `service_role`; solo `anon key` + JWT del usuario.

```mermaid
sequenceDiagram
  participant UI as Pantalla app/
  participant Hook as Feature hook
  participant SB as Supabase
  participant EF as Edge Function

  UI->>Hook: Acción del usuario
  Hook->>SB: Leer/escribir datos
  Hook->>EF: Generar outfit (IA)
  EF->>SB: Consulta con service_role
  EF-->>Hook: Outfit generado
  Hook-->>UI: Estado actualizado
```

## Stack técnico

| Capa | Tecnología |
|------|------------|
| Mobile | Expo SDK 54, React Native 0.81, React 19 |
| Navegación | Expo Router |
| Estilos | NativeWind (Tailwind 3.3) |
| Estado global | Zustand |
| Datos remotos | Supabase + React Query |
| Backend | Supabase (Postgres, Auth, Storage, Edge Functions) |
| IA | Gemini (vía Edge Functions, no en cliente) |
| Builds | EAS (`development` + `personal`, distribución interna) |

## Reglas arquitectónicas

1. **`app/` orquesta, `features/` decide** — sin lógica de dominio en rutas.
2. **Secretos solo en Edge Functions** — nunca `service_role` ni API keys de IA en el cliente.
3. **RLS en todas las tablas** — acceso acotado por `auth.uid() = user_id`.
4. **Archivos ≤ 500 líneas** — dividir en subcomponentes o módulos más pequeños.
5. **Solo mobile** — no introducir patrones de Next.js ni web app.

## Referencias

- [product.md](./product.md) — visión y MVP
- [database.md](./database.md) — esquema Supabase
- [business.md](./business.md) — alcance del proyecto
