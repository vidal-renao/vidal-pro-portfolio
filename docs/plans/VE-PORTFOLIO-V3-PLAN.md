# VE-PORTFOLIO-V3 — Plan técnico (Fase 4)

Estado: **Proposed** — pendiente de aprobación (PUERTA 2). No se ha implementado nada.
Especificación aprobada por el propietario el 2026-12-09: `docs/specs/VE-PORTFOLIO-V3.md`. Suelo medido: `docs/qa/portfolio-baseline.md`.
Una aprobación del plan no autoriza merge, despliegue ni cambios de visibilidad de repos.

## 1. Arquitectura afectada

Next.js 16 (App Router), next-intl, Tailwind 4, Zod, Playwright. **Una sola dependencia nueva, solo de desarrollo** (`@axe-core/playwright`, decisión B). Fuentes únicas: `content/projects.ts` (datos) y `messages/{de,en,es}.json` (texto). Estado `in-development` toca el tipo `ProjectStatus` y todo lo que lo consume.

## 2. Hallazgos nuevos al preparar el plan

- `lib/cv/profileContent.ts` (línea 66) lista `matchpoint-ai` en los proyectos de una variante del CV generado: al retirar MatchPoint hay que quitarlo también ahí, o el generador puede fallar o seguir mostrándolo. **Verified**
- Si el PDF estático `public/assets/Vidal_Renao_CV_EN.pdf` menciona MatchPoint: **Pending** (no leído).
- El conteo de proyectos del héroe (`Hero.tsx`, línea 35) excluye solo `lab`; con `in-development` hay que decidir (decisión D). **Verified**
- No existe manifest PWA (`manifest.ts` o `.webmanifest`): la spec lo cita en RF-BRD-01. **Verified**
- No existen `MEMORY.md`, `CHANGELOG.md`, `docs/adr/` ni `docs/journal/`. **Verified**
- Varios tests usan `PROJECTS.length`; el test de sitemap fija 36 entradas (sigue válido: 11 proyectos × 3 idiomas + 3 portadas). **Verified**
- `.github/workflows/ci.yml` existe; el CI se revisa en la validación. **Verified** (solo existencia)

## 3. Git

- Rama de trabajo propuesta: `feat/portfolio-v3-2026-12`, creada desde `feat/project-detail-seo-2026-12` (HEAD `de169bb`), porque la spec depende de esas fichas. Si esa rama ya está en `main`, se parte de `main` (**Unknown**; requiere `git fetch`).
- Antes de cada commit: `git diff --name-only --diff-filter=D origin/main`. Sin force push, sin merge, sin despliegue.
- Git lo ejecuta el propietario con scripts PowerShell (decisión A), porque mi shell no puede borrar los `.lock` de Git en tu carpeta.

## 4. Tareas (9 de 10 permitidas)

Orden TDD: cada tarea empieza con la prueba que falla.

**T1 — Estado `in-development`**
- Archivos: `content/projects.ts` (tipo), `components/features/projects/ProjectCard.tsx` (`STATUS_STYLE`), `app/[locale]/projects/[slug]/page.tsx` (tipo JSON-LD: `CreativeWork` para `in-development`), `components/sections/Hero.tsx` (conteo), `messages/*.json` (`projects.ui.status`), `tests/e2e/project-detail-seo.spec.ts` y `portfolio.spec.ts`.
- Prueba primero: etiqueta localizada del nuevo estado en DE/EN/ES y tipo `CreativeWork` en la ficha.
- Cubre: RF-PRJ-04, RF-SEO-02 (parte).

**T2 — Cambios en proyectos existentes**
- `matchpoint-ai` fuera de `PROJECTS`, de los 3 `messages` y de `lib/cv/profileContent.ts`; `helpdesk-ai` a `demo`; `dnamar.repo = null`; `jobpilot-ai` y `flowpilot-ai` con repo público (tras leer sus README); `featured` = helpdesk-ai, jobpilot-ai, flowpilot-ai; `m365-lab` sin `featured`; orden y agrupación por pilar.
- Prueba primero: 404 de `/{locale}/projects/matchpoint-ai`, ausencia en sitemap, ningún enlace de código a repo privado, `featured` exacto, orden.
- Cubre: RF-PRJ-01, 03, 06, 07, 08, 09.
- Condición: revisar README de jobpilot-ai y flowpilot-ai antes de enlazar; comprobar el estado del PR `chore/helpdesk-repo-name` para no duplicarlo.

**T3 — Ficha de ReservaFácil (DE/EN/ES)**
- `content/projects.ts` + `messages/*.json`; web `https://reservafacil-sigma.vercel.app`, repo `vidal-renao/reservafacil`; estado `in-development`; contenido solo el verificado (README + web): PWA multiempresa para peluquerías, Next.js 16, Supabase con RLS, especificación y plan aprobados, cuentas y login, reservas aún no implementadas.
- Sin captura salvo que me la des (RF-PRJ-05 admite ficha sin imagen).
- Prueba primero: ficha en los 3 idiomas, texto «reservas no implementadas», sin overflow a 360 px, sin claves visibles.
- Textos DE para tu revisión.
- Cubre: RF-PRJ-02, 05, RNF-I18N-01.

**T4 — Mapa de alineación y propuesta GitHub**
- Entregable `docs/qa/alignment-map.md`: tabla portfolio ↔ GitHub ↔ LinkedIn ↔ CV con textos propuestos para descripciones y topics (matchpoint-ai, aura-ai, solarpilot, m365-enterprise-lab). No modifica GitHub, LinkedIn ni CV.
- Requiere leer el CV PDF y que me pases lo que muestra LinkedIn (no tengo acceso).
- Cubre: RF-ALN-01, 02.

**T5 — `ItemList` JSON-LD en la portada**
- `app/[locale]/layout.tsx` o la portada (`structuredData`), reutilizando los nodos existentes; `ItemList` con los 11 proyectos enlazando a sus fichas; `SoftwareApplication` solo en proyectos con web viva abierta; `CreativeWork` en lab, clientes y `in-development`.
- Prueba primero: el JSON-LD de portada incluye `ItemList` con 11 elementos y URLs de ficha válidas.
- Cubre: RF-SEO-02, 03.

**T6 — CLS del héroe**
- `components/sections/Hero.tsx` y `app/globals.css`: diagnosticar el salto de `.hero-portrait` (causa **Unknown**); corregir sin cambiar el diseño.
- Prueba primero: test Playwright que registra layout shifts (`PerformanceObserver`) en `/en`, `/de`, `/es` a 1440 px y falla si CLS ≥ 0,1.
- Cubre: RF-FE-03, RNF-PERF-01.

**T7 — LCP móvil de la ficha de proyecto**
- `app/[locale]/projects/[slug]/page.tsx` y la imagen de `helpdesk-ai.png`: prioridad de carga, `sizes`, formato/peso de la captura; causa **Unknown** hasta medir el elemento LCP.
- Verificación: Lighthouse móvil de la ficha < 2,5 s (se comprueba con el script de baseline).
- Cubre: RNF-PERF-01.

**T8 — Marca: mark refinado**
- Paso 8a (sin sustituir nada): proponer variantes de `public/icons/ve-mark.svg` (limpieza de trazado, monocromo, invertida, legible a 16/32/180 px) en una carpeta nueva `brand/mark-proposal/` y una hoja de comparación antes/después para ti.
- **Parada:** no se reemplaza el mark en cabecera, favicon, Apple touch icon ni imagen OG hasta tu aprobación del antes/después.
- Paso 8b (tras aprobación): aplicar en `components/ui/BrandMark.tsx`, `app/layout.tsx`, `public/icons/*`, `lib/og/socialImage.tsx`; todo color por token de `app/globals.css`.
- Prueba primero: presencia de iconos y favicon, texto alternativo, contraste de pares de tokens.
- Cubre: RF-BRD-01, 02.

**T9 — Documentación, validación final y PR**
- Crear `MEMORY.md`, `CHANGELOG.md`, `docs/adr/` (decisión de estado `in-development` y de no usar Framer Motion), `docs/journal/`; corregir la mención a Framer Motion en `CLAUDE.md`.
- Validación completa: lint, typecheck, build, E2E (suelo: 0 fallos), Lighthouse frente a la línea base, capturas a 360/768/1440 px en DE/EN/ES con movimiento reducido, JSON-LD, sitemap, hreflang, canonical contra producción, ningún enlace de proyecto o repo con 404, búsqueda de secretos, `npm run audit`.
- Informe en `docs/qa/portfolio-v3-validation.md` y PR sin merge ni despliegue.
- Cubre: RNF-DOC-01, RNF-SEG-01, RNF-TST-01 y el cierre de RF-FE-01/02 y RF-BRD-02.

## 5. Skills

- `marketing:seo-audit` en T5 y T9 (metadatos, JSON-LD, palabras clave del perfil real).
- `marketing:brand-review` en T3 y T9 (tono suizo, prohibidas «Senior», «innovative»…).
- `frontend-design` y `small-business:brand-style` en T8 (marca y tokens).
- `canvas-design` solo si necesito la hoja visual de comparación del mark en PNG/PDF.

## 6. Riesgos

- Medición con una pasada y en local (varianza desconocida); se repite tres veces la medición final de las páginas con objetivo.
- La causa de CLS y LCP es **Unknown** hasta T6 y T7; si el fix exige cambiar el diseño, se vuelve a consultar.
- Retirar MatchPoint afecta al generador del CV; se prueba la descarga del CV en EN/DE/ES.
- FlowPilot AI destacado con web casi vacía: la ficha se apoya en el repo público.
- Posible rebase con `origin/main` (que avanzó): requiere tu autorización.

## 7. Decisiones del propietario sobre el plan (2026-12-09)

A. Git: **lo ejecuta el propietario con scripts PowerShell** (un script por paso, con confirmaciones). Claude no ejecuta Git en la carpeta.
B. axe: **sí, `@axe-core/playwright` como devDependency** (única dependencia nueva; no entra en el bundle). Se añade en T9 con su justificación en el ADR.
C. Manifest PWA: **fuera de alcance**; RF-BRD-01 se cumple con cabecera, favicon, Apple touch icon e imagen OG.
D. Conteo del héroe: **se excluyen `lab` e `in-development`** (pasa a 9 con las decisiones actuales).

Aprobación del plan: **Pending** (falta tu aprobación por escrito de este plan, PUERTA 2).

© VIDAL ECOSYSTEM
