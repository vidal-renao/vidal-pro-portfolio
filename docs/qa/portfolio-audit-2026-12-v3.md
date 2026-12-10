# Auditoría Fase 1 — Portfolio V3 (2026-12-09)

Estado: solo lectura. No se ha modificado código, ni Git, ni repos remotos. Este archivo es el único entregable creado en la carpeta (sin commit).
Etiquetas: Verified · Implemented · Proposed · Pending · Unknown.

## 1. Estado Git y contexto

- Rama actual: `feat/project-detail-seo-2026-12` (HEAD `de169bb`), alineada con su remota; árbol de trabajo sin cambios. **Verified**
- `origin/main` avanzó (`1dbcc47` → `80f6d87`) según `git fetch --dry-run`; no se ha hecho fetch real ni se ha visto qué contiene (¿PR `chore/helpdesk-repo-name`?). **Unknown**
- Si `feat/project-detail-seo-2026-12` y `feat/seo-hardening-2026-12` ya están fusionadas en `main`: no comprobado. **Unknown**
- Existen `CLAUDE.md`, `AGENTS.md`, `README.md`, `CONTRIBUTING.md`, `SECURITY.md`. `MEMORY.md` **no existe** en la raíz. **Verified**
- `docs/qa/` no existía; `docs/specs`, `docs/plans`, `docs/journal` tampoco. **Verified**
- Stack real (package.json): Next ^16.4.6, React 19.3.1, next-intl ^4.12, Tailwind ^4, Zod ^4, Playwright ^1.60, Lighthouse ^13 (dev). **Verified**
- **Discrepancia:** el Prompt Maestro y `CLAUDE.md` citan Framer Motion, pero **no está en package.json y no se importa en `app/`, `components/` ni `lib/`**. Hay que decidir si el movimiento actual es CSS (`reveal`) y no añadir la dependencia. **Verified**
- `CLAUDE.md` indica fondo `#060606`; el Prompt Maestro indica `#080e1c` en `app/globals.css`. No contrastado aún. **Unknown**
- Suite E2E existente: 23 specs en `tests/e2e/` (incluye `project-detail-seo`, `seo-indexability`, `phase2-dual-pillar`). **Verified**

## 2. Línea base técnica (lint, typecheck, build, E2E, Lighthouse, axe)

**Pending.** No se pudo medir desde esta sesión: `node_modules` es de Windows (`swc-win32-x64-msvc`) y el shell de Claude es Linux; además no hay Chrome para Lighthouse. Hay que ejecutarla en tu PC de Basel (script en la propuesta de la sección 7). Hasta entonces no existe "suelo" medible y `RNF-PERF-01` no es verificable.

## 3. Verificación de proyectos

Comprobado con lectura de la página pública (WebFetch) y la API pública de GitHub. No se pudo abrir las URLs de Vercel desde el shell (lista de dominios permitidos); sin capturas ni Lighthouse.

| Slug | URL abre | Estado hoy (portfolio) | Estado real observado | Repo | Observaciones |
|---|---|---|---|---|---|
| helpdesk-ai | Sí, landing DE, sin claves i18n | production | Landing con vista de ejemplo ficticia (tickets TK-0241…); login enlaza a la app | Público: **`helpdesk-ai-ticket-system`**. El portfolio enlaza `ticket-system` (GitHub responde *Moved Permanently*) | Corrección de enlace en PR aparte (no verificado si está fusionado). La landing es ficticia/demo: valorar `demo` en lugar de `production` — decisión tuya |
| m365-lab | n/a (URL = repo) | lab | Repo público, último push 2026-04-16, sin topics ni homepage | Público | Descripción GitHub en inglés genérico |
| jobpilot-ai | Sí, página `/install`, sin errores | production | Página de instalación PWA | **Público** (`repo: null` en portfolio) | Oportunidad: enlazar repo (pushed 2026-12-09) |
| flowpilot-ai | Sí, pero casi vacía: título "FlowPilot AI" y pie v0.2.0 | staging | Página mínima; sin aviso de pruebas visible | **Público** (`repo: null`) | Oportunidad: enlazar repo. La URL no demuestra por sí sola lo que se afirma en la ficha |
| invoice-auto | No comprobada hoy | demo | Repo público, último push 2026-10-01 | Público | **Unknown** (URL) |
| matchpoint-ai | Sí, sin claves i18n | demo | Job board con "94% match accuracy", "48h", "50+ jobs" **sin fuente** y logos/nombres de empresas (Accenture, Deloitte, Roche…) sin relación verificable; enlaces con ruta `/es/` | Público; descripción GitHub = "matchpoint-ai", sin topics | Incumple la regla 1. Reaparece el motivo de exclusión de octubre. **Propuesta: retirar** hasta corregirlo — decisión tuya |
| waai | No comprobada hoy | staging | Rama por defecto `release/staging-v0.9.0` | Público | **Unknown** (URL) |
| aura-ai | No comprobada hoy | demo | Repo: "Enterprise Revenue Intelligence Platform for SwissGlow Tech DACH" (empresa ¿ficticia?) | Público | **Unknown**; sin topics |
| solarpilot | No comprobada hoy | demo | Repo público, sin topics | Público | **Unknown** (URL) |
| dnamar | No comprobada (sin tocar, por tu decisión) | production | — | `limpiezas-najip-maritza`: **404 en GitHub (privado)** pero el portfolio lo enlaza | Mantengo dnamar intacto salvo el enlace de código muerto: **decisión tuya** (quitar enlace de código / dejar solo web) |
| naturae | No comprobada hoy | production | — | null | **Unknown** (URL); `docs` previos mencionan bloqueos de go-live |

### Proyectos nuevos

| Proyecto | URL | Qué se ve hoy | Repo público | Evidencia en README | Estado honesto propuesto |
|---|---|---|---|---|---|
| **ReservaFácil** | `reservafacil-sigma.vercel.app` abre: landing en alemán con registro/login y aviso de que **la reserva aún no está disponible**; meta en español | Cuentas sí; reservas **no** | Sí (`reservafacil`, push 2026-12-09) | README: especificación y plan aprobados; T-01 hecho; funciones de reserva **no implementadas**; PWA DE/EN/ES; RLS en migraciones | Hoy es `staging`/en desarrollo, no `production` ni `demo` de reservas. El tipo `ProjectStatus` no tiene "en desarrollo": decisión de modelo |
| **Core Agent Engine** | `core-agent-engine.vercel.app`: **no se pudo cargar (error cliente)**; probablemente solo API (`POST /api/v1/audit`) | Sin UI comprobable | Sí (push 2026-12-09) | README: ejecutor Claude Sonnet + auditor Haiku, bucle ≤3 iteraciones, Zod, telemetría Supabase, Husky + GitHub Actions; "prototipo funcional", sin métricas | `lab` (código + README). La URL de Vercel no debe presentarse como demo si no abre |
| **AI Operations Hub** | `ai-operations-hub-zeta.vercel.app`: **muralla de acceso** ("Access key"), v0.2.0 | No se puede ver nada sin clave | Sí (push 2026-12-09) | README: multi-tenant, RLS, plantillas por sector, RBAC; autenticación real **planificada (T-0105)**; "tratar cualquier despliegue como demostración" | `demo` restringida o `lab`. No hay captura pública posible sin clave; no pedirla por chat. Decisión tuya: crear captura tú o publicar sin imagen |

## 4. Contenido y tono

- Palabras prohibidas: sin «Senior», «passionate», «innovative», «leverage», «synergy». «architecture» aparece en usos técnicos (descripciones), no como cargo; «Architect» no aparece como título. **Verified** (grep en `messages/`, `content/`, `app/`, `components/`, `lib/`)
- Experiencia actual: `freelance-2025` se muestra como «Own IT projects» sin empleador, conforme a la regla 4. El **id** interno y 2016 «Freelance / Agentur» (histórico) conservan "freelance": no se tocan sin consulta. **Verified**
- Testimonios: dos citas de D'Namar GmbH (CEO y responsable de operaciones) enlazadas a dnamar.ch. El visitante **no puede comprobar** las citas por sí mismo. Incumple en sentido estricto la regla 1; decisión tuya (conservar con consentimiento documentado, o retirar). No lo toco. **Unknown** (consentimiento)
- Hero: «Reliable IT today. AI-ready tomorrow.» presente en EN/DE/ES. **Verified**
- Proyecto `matchpoint-ai` y los datos no verificables: ver sección 3.

## 5. SEO técnico (revisión de código, sin medir)

- Existentes: canonical por idioma, JSON-LD `Person` + `ProfilePage` (portada), `BreadcrumbList` + entidad de proyecto en fichas, `robots` con `/api/` y `/{locale}/print` bloqueados, sitemap con 3 portadas + 33 fichas con alternates y `x-default`. **Implemented** (en rama sin fusionar, sin validar en producción)
- **Falta:** `ItemList` de proyectos (RF-SEO-02) — no encontrado en `app/[locale]` ni `lib`. **Verified** (grep)
- El sitemap enumera `PROJECTS`; si se añaden 3 proyectos o se retira uno, las fichas cambian de 33 a otra cifra y hay que actualizar tests. **Verified**
- El SEO de fichas se implementó en `feat/project-detail-seo-2026-12`; si está en `main` y desplegado: no comprobado. **Unknown**

## 6. Mapa de alineación (portfolio ↔ GitHub ↔ LinkedIn ↔ CV)

Solo lista; no se corrige nada fuera del portfolio.

| Elemento | Portfolio | GitHub | LinkedIn | CV (`Vidal_Renao_CV_EN.pdf`) |
|---|---|---|---|---|
| Titular | Portfolio: «Fullstack Developer & IT Specialist» (según Prompt Maestro); no releído en esta sesión | Bio: «Fullstack Software Developer & Cloud/SysAdmin \| AI Automation, SaaS, Next.js, TypeScript, Supabase, Microsoft 365 \| Basel, CH \| Open to permanent roles» | Prompt Maestro: «IT System Administrator & Full-Stack Developer \| Microsoft 365 · Azure · Next.js · Supabase \| …» | **Pending** (PDF no leído) |
| Ubicación | «Switzerland» en experiencia; commits «Switzerland and Liechtenstein» | «Basel, Switzerland» | **Unknown** | **Pending** |
| Enlace web de GitHub | — | `https://vidal-pro-portfolio.vercel.app/en` | **Unknown** | **Pending** |
| Descripciones de repos | Textos propios en `messages/*.json` | HelpDesk AI, JobPilot, FlowPilot, ReservaFácil, Core Agent Engine, AI Operations Hub, Invoice Auto, WAAI: descriptivas con topics. **MatchPoint: «matchpoint-ai», sin topics. Aura, SolarPilot, M365 Lab: sin topics** | **Unknown** | n/a |
| Proyectos insignia | helpdesk-ai, m365-lab, jobpilot-ai, flowpilot-ai (`featured`) | **Unknown** (pins no leíbles desde la API pública) | HelpDesk AI y JobPilot AI | **Pending** |

Discrepancias confirmadas para tu decisión (no decido yo): (a) titular del portfolio frente a LinkedIn y GitHub; (b) `featured` incluye m365-lab y flowpilot-ai, LinkedIn solo HelpDesk AI y JobPilot AI.

## 7. Propuestas y decisiones pendientes (Proposed)

Decisiones que necesito de ti antes de la especificación:
1. **MatchPoint AI:** ¿retirar hasta quitar métricas y nombres de empresas sin fuente, o mantener corrigiendo? (propuesta: retirar)
2. **HelpDesk AI:** ¿`production` o `demo`? Su landing usa datos de ejemplo ficticios.
3. **ReservaFácil:** ¿añadir estado «en desarrollo» al modelo o usar `staging` con texto claro de que reservas no existen aún?
4. **Core Agent Engine:** ¿ficha como `lab` sin enlace a Vercel (que hoy no abre)?
5. **AI Operations Hub:** ¿captura propia desde tu acceso, o ficha sin imagen? ¿`demo` o `lab`?
6. **Testimonios D'Namar:** ¿mantener? (¿hay consentimiento escrito de ambas personas?)
7. **dnamar:** enlace a repo privado (404): ¿quitarlo?
8. **jobpilot-ai y flowpilot-ai:** ¿enlazar sus repos ya públicos?
9. **Framer Motion:** confirmar que no se añade (no está instalado).
10. **Titular del portfolio:** ¿se queda «Fullstack Developer & IT Specialist» o se alinea?

Para la línea base, ejecutar en tu PC (script a medida cuando lo pidas): `npm run lint`, `npm run typecheck`, `npm run build`, `npm run test:e2e`, Lighthouse móvil y escritorio de `/en`, `/de`, `/es` y una ficha.

## 8. Qué NO se hizo

- Línea base (Lighthouse, axe, Web Vitals, build, E2E): **Pending**.
- Revisión de `docs/portfolio-audit-2026-09/10`, `VE-PORTFOLIO-*`, certificados y CV PDF: **Pending** (solo se leyó `project-detail-seo-2026-12.md`).
- LinkedIn: no accesible desde esta sesión. **Unknown**.
- URLs de invoice-auto, waai, aura-ai, solarpilot, naturae, m365-lab: no abiertas hoy. **Unknown**.
- Skills solicitadas (brand-review, seo-audit, frontend-design, canvas-design, brand-style): no ejecutadas todavía; encajan en las fases 2 y 5 y las aplicaré tras la puerta 1.

## 9. Decisiones del propietario (2026-12-09, respuestas en chat)

| # | Tema | Decisión |
|---|---|---|
| 1 | MatchPoint AI | Retirar de la sección de proyectos por ahora; el repo no se toca |
| 2 | HelpDesk AI | Estado `demo` (sigue como insignia) |
| 3 | ReservaFácil | Añadir con **nuevo estado «en desarrollo»** (ampliar `ProjectStatus` y textos DE/EN/ES) |
| 4 | Core Agent Engine | **No añadir** hasta que esté desarrollado |
| 5 | AI Operations Hub | **No añadir** todavía |
| 6 | Testimonios D'Namar | Mantener solo si hay consentimiento escrito de ambas personas; si no, retirar. Consentimiento: **Unknown** |
| 7 | dnamar | Quitar solo el enlace de código (repo privado) |
| 8 | jobpilot-ai, flowpilot-ai | Enlazar ambos repos públicos (tras revisar README) |
| 9 | Framer Motion | No añadir; movimiento con CSS y `prefers-reduced-motion`; corregir la mención en la documentación |
| 10 | Titular | Mantener «Fullstack Developer & IT Specialist»; solo anotar la diferencia con LinkedIn |

Efecto: proyectos publicados = 11 − MatchPoint + ReservaFácil = 11 (33 fichas, sin cambio de cifra). O1 queda reducido a ReservaFácil.
