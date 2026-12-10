# Linea base del portfolio (2026-12-09 16:43)

Rama `feat/project-detail-seo-2026-12` · commit `de169bb` · medido en local sobre build de produccion (`next start`).
Estado: **Verified** para lo medido aqui; axe y revision manual de teclado/lector: **Pending**.

| Paso | Resultado |
|---|---|
| lint | exit 0 (20s) |
| typecheck | exit 0 (10s) |
| build | exit 0 (18s) |
| e2e | exit 0 (329s), repetido con Chromium instalado |
| e2e-resumen | 58 skipped / 328 passed (5.5m) |
| lighthouse | ver tabla |

## Lighthouse

| Modo | Pagina | Rend. | Acces. | Buenas pr. | SEO | LCP (s) | CLS | TBT (ms) |
|---|---|---|---|---|---|---|---|---|
| mobile | /en | 78 | 100 | 100 | 92 | 1.22 | 0 | 960 |
| mobile | /de | 76 | 100 | 100 | 92 | 1.09 | 0 | 1195 |
| mobile | /es | 77 | 100 | 100 | 92 | 1.10 | 0 | 1114 |
| mobile | /en/projects/helpdesk-ai | 93 | 100 | 100 | 92 | 2.68 | 0.000 | 202 |
| desktop | /en | 75 | 100 | 100 | 92 | 0.71 | 0.274 | 270 |
| desktop | /de | 77 | 100 | 100 | 92 | 0.79 | 0.001 | 522 |
| desktop | /es | 83 | 100 | 100 | 92 | 0.74 | 0.001 | 361 |
| desktop | /en/projects/helpdesk-ai | 100 | 100 | 100 | 92 | 0.62 | 0 | 5 |

Logs completos en docs/qa/baseline-raw/. Estos valores son el suelo: no se puede empeorar (RNF-PERF-01).

## Notas de la medición (2026-12-09)

- **E2E válido (2.ª pasada):** 328 passed · 58 skipped · 0 failed (5,5 min). La 1.ª pasada (334 fallos) fue inválida por falta de Chromium de Playwright. **Verified**
- **CLS de escritorio `/en` = 0.274** (objetivo < 0,1): un único salto de diseño en `.hero-portrait` (retrato del héroe). Medido en local, una sola pasada. **Verified** (síntoma), **Unknown** (causa exacta)
- **LCP móvil de la ficha `/en/projects/helpdesk-ai` = 2,68 s** (objetivo < 2,5 s): supera el objetivo; el resto de páginas está por debajo de 1,3 s. **Verified**
- **TBT móvil ≈ 1 s en las portadas** (rendimiento 76–78). **Verified**
- **SEO 92 en todas las páginas:** la única auditoría fallida es `canonical` (no válido). Probablemente se debe a medir en `localhost` con canonical apuntando al dominio de producción; confirmar contra producción. **Unknown**
- JavaScript sin usar: unos 53 KiB en portada y 29 KiB en ficha. **Verified**
- Accesibilidad 100 y buenas prácticas 100 en todas (Lighthouse); axe y revisión manual siguen **Pending**.
