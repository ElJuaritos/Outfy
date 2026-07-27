# Outfy — Negocio

## Estado actual

Outfy está en fase **MVP para uso personal**. El objetivo inmediato es construir una herramienta que resuelva el problema del fundador: inspiración de moda personalizada a partir del propio clóset, con outfits generados por IA y contexto real (clima, ocasión, hora).

La app aún no está orientada a escala comercial ni a un lanzamiento público amplio.

## Validación

| Fase | Estado |
|------|--------|
| MVP personal | **En curso** — uso diario por el creador del proyecto |
| Validación con otras personas | **Pendiente** — se evaluará después de tener el MVP funcional |
| Métricas de producto (retención, NPS, etc.) | **No iniciado** |

### Criterios tentativos para abrir validación externa

- Clóset personal usable (alta y organización de prendas).
- Generación de outfits estable con feedback like/dislike.
- Experiencia mobile fluida en Expo Go / build de preview.

Estos criterios pueden ajustarse según aprendizajes del uso personal.

## Monetización

**No definida todavía.**

Posibles direcciones a explorar más adelante (sin compromiso):

- Modelo freemium (límite de generaciones de outfits / prendas).
- Suscripción premium (más contexto, historial, recomendaciones de compra).
- Afiliados externos (links a retailers donde el usuario compra fuera de la app).

Ninguna de estas opciones forma parte del MVP. La carpeta `features/subscription/` existe como placeholder arquitectónico.

## Modelo de negocio — lo que Outfy **no** es

- **No es marketplace** — no hay checkout ni catálogo de venta in-app.
- **No es red social de moda** — el foco es utilidad personal, no feed público.
- **No compite con retailers** — ayuda a decidir qué comprar fuera, complementando tiendas existentes.

## Roadmap de negocio (alto nivel)

```mermaid
flowchart LR
  A[MVP personal] --> B[Validación con early users]
  B --> C[Definir monetización]
  C --> D[Escala y go-to-market]
```

1. **MVP personal** — validar que el producto resuelve el problema core.
2. **Early users** — invitar a un grupo pequeño, recoger feedback cualitativo.
3. **Monetización** — decidir modelo según uso real y disposición a pagar.
4. **Escala** — solo si la validación confirma valor repetible.

## Riesgos y supuestos

| Supuesto | Riesgo si falla |
|----------|-----------------|
| La IA genera outfits útiles con un clóset pequeño | Baja percepción de valor en onboarding |
| El contexto clima/ocasión mejora las sugerencias | Feature percibida como “nice to have” |
| Los usuarios dan feedback like/dislike | Menos mejora iterativa del gusto personal |
| La compra externa es suficiente (sin marketplace) | Usuarios esperan comprar in-app |

## Referencias

- [product.md](./product.md) — propuesta de valor y MVP
- [architecture.md](./architecture.md) — stack y costos técnicos implícitos (IA, Supabase)
