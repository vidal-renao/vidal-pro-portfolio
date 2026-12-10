# VE-PORTFOLIO-V3 — Revisión SEO técnica y de marca (solo lectura)

2026-12-10 · rama `feat/portfolio-v3-2026-12` · método: lectura del código y de `messages/*.json`; sin herramientas SEO conectadas, sin medición en producción, sin competidores analizados.
Etiquetas: Verified (leído en el código) · Unknown (sin datos) · Proposed.

## 1. SEO técnico

| Comprobación | Estado | Detalle |
|---|---|---|
| Canonical por página y por idioma | Pass (Verified) | Home y fichas definen canonical absoluto `/{locale}...` |
| hreflang de/en/es + x-default → `/en` | Pass (Verified) | Coincide en layout, ficha y sitemap |
| Sitemap | Pass (Verified) | 36 URL con alternates; incluye fichas |
| robots.txt | Warning | `Disallow` de `/{locale}/print` y la página además lleva `noindex`: un Disallow impide que el rastreador vea el noindex. Inocuo si nadie enlaza `/print` |
| JSON-LD | Pass (Verified) | WebSite/Person/ProfilePage, ItemList en home, BreadcrumbList y CreativeWork/SoftwareApplication en fichas. Validación con herramienta externa: Pending |
| OG / Twitter | Pass (Verified) | Imagen propia por idioma; en fichas, captura del proyecto o la imagen del idioma |
| OG `type: profile` en home | Pass | Coherente con ProfilePage |
| `keywords` meta | Low | Google la ignora; no aporta ni daña |
| H1 único | Pass (Verified) | Un `h1` en home (nombre) y en ficha (título) |
| `alt` de capturas | Pass (Verified) | Texto alternativo traducido en fichas |
| `/` redirige a `/en` | Warning | Un visitante DE/ES entra en EN; el idioma se cambia a mano. Qué hace `proxy.ts` con `Accept-Language`: Unknown |
| Indexación real, posiciones, enlaces entrantes, Core Web Vitals de campo | Unknown | Requiere Search Console y producción |

### Longitudes de título y descripción (referencia 50–60 / 150–160 caracteres)

| Página | Problema | Severidad |
|---|---|---|
| Home EN/DE/ES, `description` | 216 / 219 / 226 caracteres: se truncará en resultados | Medium |
| Home ES, título | 69 caracteres (EN 61, DE 60) | Medium |
| Ficha `m365-lab`, título | 69 caracteres en los tres idiomas | Medium |
| Fichas `dnamar` (75–87), `naturae` (77–88), `waai` (100–115) | Descripción corta, poca información útil | Low |
| `flowpilot-ai` DE/ES (167/168), `reservafacil` ES (163) | Ligeramente por encima de 160 | Low |

Las descripciones de fichas reutilizan el `summary`: cualquier ajuste debe mantener el resumen visible coherente.

## 2. Palabras clave (Unknown)

Sin volumen ni dificultad: no hay herramienta SEO conectada ni se pidió investigación web. No se inventan cifras. Las consultas objetivo ya presentes en `keywords` (Systemadministrator Schweiz/Liechtenstein, Microsoft 365, Entra ID, Full-Stack-Entwickler Schweiz, KI-Automatisierung) se pueden validar con Search Console tras publicar.

## 3. Revisión de marca (voz: sobria, verificable, estilo suizo)

Sin hallazgos de severidad alta. No hay títulos «Senior/Architect» ni afirmaciones de cumplimiento (nDSG, GDPR) en los textos revisados. Las menciones a RLS, ADR y tests describen mecanismos, no cumplimiento.

| Texto | Problema | Severidad | Propuesta |
|---|---|---|---|
| `m365-lab` título «Enterprise M365 & Hybrid Identity Lab» | «Enterprise» sobredimensiona un laboratorio simulado y alarga el título (69) | Medium | «Microsoft 365 & Hybrid Identity Lab» (el resumen ya dice «simulated company») |
| ReservaFácil (EN/DE/ES): «Accounts and sign-in exist», «specification and plan approved before coding», «Next.js 16» | Afirmaciones redactadas por Claude; no comprobadas contra el repo hoy | Medium | Confirmar con el propietario o con el repo; si no, quitar «specification and plan approved…» |
| HelpDesk: «every hand-off is recorded», «internal notes never leave the team» | Absolutos difíciles de probar | Low | «hand-offs are recorded», «internal notes stay with the team» |
| HelpDesk «290 tests», SolarPilot «137 automated tests», FlowPilot «15 ADRs» | Cifras que caducan; no revalidadas | Low | Verificar antes de publicar o redondear («more than 100 tests») |
| Home ES: «IT fiable hoy. Preparada para la IA mañana.» | Concordancia dudosa («IT» sin género claro) | Low | «TI fiable hoy. Lista para la IA mañana.» o conservar el lema en inglés |
| `ui.projectDetail.open["in-development"]` «Open current version» | Correcto y sobrio | — | Sin cambio |

### Revisiones sugeridas (before → after)

- m365-lab: «Enterprise M365 & Hybrid Identity Lab» → «Microsoft 365 & Hybrid Identity Lab».
- HelpDesk: «every hand-off is recorded» → «each hand-off is recorded».
- Home EN, descripción (216 → ~155): «IT Systems Administrator and Full-Stack Developer for Switzerland and Liechtenstein: Microsoft 365, Entra ID, web applications and AI automation for businesses.» (Proposed; el titular y el lema no cambian)

## 4. Plan

Quick wins (≈1–2 h, Proposed): acortar las 3 descripciones de la home; título de `m365-lab`; revisar los dos textos de ReservaFácil.
Inversiones (Proposed): Search Console tras publicar; validar JSON-LD con herramienta externa; decidir negociación de idioma en `/`; medir LCP en producción.
Cualquier cambio de texto público requiere tu aprobación (posicionamiento y verificabilidad).

## 5. Aplicado (2026-12-10, aprobado por el propietario)

- Descripciones de la home (`app/[locale]/layout.tsx`): 159 / 159 / 156 caracteres (EN/DE/ES); titular y lema sin cambios.
- Laboratorio M365: título, `evidence`, `proof` y `bridge` en los 3 idiomas, README y test `phase2-dual-pillar`. El repositorio público sigue llamándose `m365-enterprise-lab`: diferencia de nombre aprobada por el propietario (RF-ALN-01).
- ReservaFácil: según el README público del repositorio (Verified) está en especificación y planificación; spec y plan aprobados; T-01 (arnés) hecha; reservas sin implementar; Next.js 16 declarado. Cuentas e inicio de sesión **no** figuran allí, por lo que se retiró esa afirmación.
- Verificación tras el cambio: Pending (suite completa).

## 6. Hallazgo nuevo

`messages/*.json` (línea ~428, stack del propio portfolio) lista «Framer Motion», que no está instalado (ADR-0004). Proposed: quitarlo. No aplicado, fuera de lo aprobado.
