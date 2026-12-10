# VE-PORTFOLIO-V3 — Informe de validación

Rama `feat/portfolio-v3-2026-12` · base `de169bb` · 2026-12-10 · Sin merge ni deploy.
Etiquetas: **Verified** (comprobado con salida real), **Implemented** (hecho, no validado del todo), **Pending**, **Unknown**.

## 1. Resultados de ejecución (salida pegada por el propietario)

| Comprobación | Resultado | Estado |
|---|---|---|
| lint / typecheck / build | exit 0 / 0 / 0 (suite completa tras T8b) | Verified |
| Playwright, suite completa tras T8b | 430 passed · 58 skipped · 0 failed (8,3 min) | Verified |
| `portfolio-v3-a11y` (axe WCAG 2.1 A/AA, home ×3 idiomas + 11 fichas EN, desktop + móvil) | 8 passed | Verified |
| Sitemap | 36 entradas (3 idiomas × (portada + 11 fichas)) | Verified |
| `npm audit --omit=dev --audit-level=high` | 0 vulnerabilidades | Verified |
| `npm audit` completo | 1 crítica (`cross-spawn` 7.0.6 vía `eslint`, solo desarrollo) + 1 baja (`minimatch`) | Verified; existían antes de añadir axe (la versión de `cross-spawn` ya estaba en el lock de HEAD) |

Los 58 skipped son los mismos en todas las ejecuciones completas desde T3 (su causa, p. ej. proyecto móvil, no se ha reanalizado hoy). Los tests de axe solo bloquean *serious/critical*; los avisos *moderate/minor* se anotan en el informe de Playwright y **no se han revisado** (Unknown).

## 2. Rendimiento (Lighthouse local, build de producción)

| Métrica | Antes | Después | Objetivo | Estado |
|---|---|---|---|---|
| CLS escritorio `/en` | 0 / 0,274 / 0,274 | 0 en 10/10 ejecuciones | < 0,1 | Verified (local) |
| LCP móvil, ficha helpdesk (mediana) | 2,72 / 2,81 / 2,69 s | 2,8 s (5 ejecuciones) | < 2,5 s | **No cumplido** |

- CLS: causa = fuente web tras el primer pintado; corregida con `display: "optional"` (ADR-0003); test con woff2 retrasado.
- LCP: `fetchpriority=high` aplicado y confirmado por Lighthouse. El coste restante es JS de hilo principal (~740 ms de scripting, ~630 ms de estilo/layout). Reducirlo exige menos JS de cliente (cambio arquitectónico, fuera de alcance). `inlineCss` probado y revertido (sin mejora).
- Producción con CDN real: **Unknown** (medir con `run-cls-lcp.ps1 -BaseUrl ... -Runs 5` tras desplegar).

## 3. Requisitos de la especificación

| ID | Estado | Evidencia / nota |
|---|---|---|
| RF-PRJ-01..04 | Verified | `portfolio-v3-status`, `-projects`, `portfolio.spec` en verde |
| RF-PRJ-05 | Verified | `portfolio-v3-reservafacil`; textos DE/ES/EN escritos por Claude: **revisión del propietario Pending** |
| RF-PRJ-06 | Verified | MatchPoint fuera de datos, UI y CV generado |
| RF-PRJ-07, 08 | Verified | enlaces comprobados por tests de proyectos |
| RF-PRJ-09 | Verified | test de orden de proyectos |
| RF-CNT-01 | Implemented | consentimiento de ambos confirmado por el propietario en chat; documento de consentimiento no revisado |
| RF-ALN-01 | Implemented | parcial: ver `alignment-map.md` |
| RF-ALN-02 | Verified (parcial) | 14 discrepancias listadas; LinkedIn **Unknown** (faltan datos del propietario); decisiones D1–D14 Pending |
| RF-BRD-01 | Implemented | marca A+ en cabecera, pie, favicon, apple-touch e icon-192 (test de marca verde). Manifest sin cambios por decisión del propietario. Imagen OG: no revisada (Unknown) |
| RF-BRD-02 | Verified (parcial) | axe `color-contrast` sin violaciones graves en las páginas auditadas; no cubre estados hover/foco ni todos los fondos |
| RF-SEO-01 | Verified | tests existentes `seo-indexability` y `seo-dual-audience` en verde |
| RF-SEO-02 | Verified | `portfolio-v3-itemlist` (11 items por idioma, sin ItemList en fichas). Validación con herramienta externa de datos estructurados: Pending |
| RF-SEO-03 | Verified | sitemap de 36 entradas |
| RF-FE-01 | Implemented | desktop 1440 y móvil Pixel 7 en verde; **360 px no probado** (Unknown) |
| RF-FE-02 | Implemented | tests previos de navegación; auditoría manual de foco no realizada |
| RF-FE-03 | Verified | CLS 0 local |
| RF-CTA-01 | Implemented | sin cambios en esta rama |
| RNF-PERF-01 | **Parcial** | CLS cumple; LCP móvil 2,8 s no cumple el objetivo, no es peor que el suelo (2,69–2,81 s) |
| RNF-SEG-01 | Unknown | no se ha auditado el bundle ni el repositorio en busca de secretos en esta fase |
| RNF-I18N-01 | Verified | tests existentes de claves/idiomas en verde |
| RNF-TST-01 | Verified | aserciones antiguas actualizadas (no borradas); 0 fallos |
| RNF-DOC-01 | Implemented | ADR-0001..0005, CHANGELOG, MEMORY, diario, mapa de alineación |

## 4. Riesgos y pendientes

1. LCP móvil por encima de 2,5 s (reducción de JS de cliente, decisión de arquitectura).
2. Banners de `brand/banners/*` con la marca antigua.
3. PDF estático del CV y repo público `matchpoint-ai` en conflicto con el portfolio (D1–D6, D10).
4. Textos de ReservaFácil y bullet de experiencia a revisar por el propietario.
5. Skills de marketing/diseño previstas por el prompt maestro (brand-review, seo-audit, frontend-design, brand-style) **no se han ejecutado**.
6. Finales de línea: índice Git en LF, árbol de trabajo en CRLF. Comprobar `git diff --stat` antes del commit (los cambios reales en `package.json` y lock son 1 y 17 líneas con `--ignore-space-at-eol`).
7. `@axe-core/playwright` 4.14.1 añadido como devDependency (decisión B del propietario).

## 5. Estado Git / despliegue

- Commits de la rama: **Unknown** (los ejecuta el propietario; la rama sigue en `de169bb`).
- PR: Pending. Merge y despliegue: no autorizados.
