# ADR-0003 — Geist con `display: "optional"`

- **Estado:** Implementado · Verificado (CLS) · **Fecha:** 2026-12-10

## Contexto
Lighthouse desktop `/en` daba CLS 0,274 en 2 de 3 ejecuciones: la fuente web cargaba tras el primer pintado, reflujaba el texto y desplazaba el retrato.

## Decisión
`app/fonts.ts` define su propio `localFont` sobre el mismo archivo Geist con `display: "optional"`. Si la fuente no está lista en el primer pintado se usa la de respaldo y no hay reflujo.

## Resultado
- CLS 0 en 10/10 ejecuciones Lighthouse locales (antes 0 / 0,274 / 0,274). Test `portfolio-v3-layout-shift.spec.ts` (woff2 retrasado 800 ms).
- Coste: en una primera visita lenta puede verse la fuente de respaldo. En visitas siguientes la fuente está en caché.
- Producción con CDN real: **Unknown**.
