# Outfy — Documentación

Índice de documentación del proyecto.

| Documento | Contenido |
|-----------|-----------|
| [product.md](./product.md) | Qué es Outfy, problema, usuario, diferenciador, MVP |
| [architecture.md](./architecture.md) | Estructura feature-first, flujo Expo Router → features → Supabase |
| [database.md](./database.md) | Esquema Supabase, RLS y migraciones |
| [supabase.md](./supabase.md) | Proyecto MCP `user-supabase_outfy`, env vars y auth |
| [business.md](./business.md) | Alcance círculo cerrado (sin monetización ni escala) |

## Desarrollo local

```bash
npm install
npx expo start
```

Para módulos nativos (cámara), usa un **dev build**:

```bash
npx eas build --profile development
```

## EAS

Perfiles en `eas.json` (distribución interna, sin stores):

| Perfil | Uso |
|--------|-----|
| `development` | Dev client con módulos nativos |
| `personal` | Build interno para el círculo cerrado |

```bash
npx eas build --profile personal
```

## Variables de entorno

Copia `.env.example` a `.env` y completa las claves de Supabase.
