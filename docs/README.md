# Outfy — Documentación

Índice de documentación del proyecto.

| Documento | Contenido |
|-----------|-----------|
| [product.md](./product.md) | Qué es Outfy, problema, usuario, diferenciador, MVP |
| [architecture.md](./architecture.md) | Estructura feature-first, flujo Expo Router → features → Supabase/PowerSync |
| [database.md](./database.md) | Esquema Supabase (en construcción) |
| [supabase.md](./supabase.md) | Proyecto MCP `user-supabase_outfy`, env vars y auth |
| [business.md](./business.md) | Estado del negocio, validación y monetización |

## Desarrollo local

```bash
npm install
npx expo start
```

Escanea el QR con Expo Go (SDK 54).

## EAS

Perfiles configurados en `eas.json`:

| Perfil       | Canal        |
|--------------|--------------|
| preview      | preview      |
| staging      | staging      |
| production   | production   |

Antes del primer build, vincula el proyecto:

```bash
npx eas init
npx eas build --profile preview
```

## Variables de entorno

Copia `.env.example` a `.env` y completa las claves de Supabase.
