# VE-PORTFOLIO-V3 — Especificación (Fase 2 + QA de Fase 3)

Propietario: Vidal Reñao Lopelo · VIDAL ECOSYSTEM
Estado: **Proposed** — pendiente de aprobación por escrito (PUERTA 1). No se ha implementado nada.
Base: rama `feat/project-detail-seo-2026-12`, commit `de169bb`. Fuentes: `docs/qa/portfolio-audit-2026-12-v3.md` (hallazgos y decisiones del 2026-12-09) y `docs/qa/portfolio-baseline.md` (suelo medido).
Etiquetas: Verified · Implemented · Proposed · Pending · Unknown.

## 1. Alcance

Evolución del diseño actual (sin rediseño): contenido de proyectos, orden y estados honestos, marca (mark refinado), SEO técnico, rendimiento y accesibilidad. Sin dependencias nuevas. Sin cambios en el formulario de contacto, en `dnamar.ch` ni en repos externos.

Fuera de alcance: cambios en GitHub, LinkedIn y CV (solo se listan discrepancias), Core Agent Engine y AI Operations Hub (aplazados por decisión del propietario), merge y despliegue.

## 2. Decisiones del propietario incorporadas

MatchPoint AI se retira · HelpDesk AI pasa a `demo` · ReservaFácil se añade con estado nuevo «en desarrollo» · Core Agent Engine y AI Operations Hub no se añaden · testimonios solo con consentimiento escrito · se quita el enlace de código de dnamar · se enlazan los repos públicos de jobpilot-ai y flowpilot-ai · sin Framer Motion · titular del portfolio sin cambios.

## 3. Suelo medido (no se puede empeorar)

Local, build de producción, una pasada. Lint, typecheck y build: exit 0. E2E: 328 passed · 58 skipped · 0 failed. Lighthouse: accesibilidad 100 y buenas prácticas 100 en todas las páginas medidas; SEO 92 (auditoría `canonical`, probable artefacto de `localhost`); rendimiento móvil portadas 76–78; LCP móvil ficha HelpDesk 2,68 s; CLS escritorio `/en` 0,274. **Verified** (ver baseline).

## 4. Requisitos (EARS)

### 4.1 Proyectos

**RF-PRJ-01** — Cuando se renderice la sección de proyectos, el sistema mostrará solo proyectos cuya URL pública o repositorio público estén verificados en la fecha de aprobación.
- Aceptación: cada entrada de `PROJECTS` tiene URL que responde 200 o repo público; MatchPoint AI no aparece.
- Casos límite: URL que exige clave (no aplica hoy tras aplazar AI Operations Hub); URL que redirige.
- Seguridad: sin datos de prueba reales ni capturas con datos personales.
- Validación: test E2E que recorre `PROJECTS`; comprobación manual de URLs antes del PR (evidencia en `docs/qa/`).

**RF-PRJ-02** — Cada proyecto tendrá problema/resumen, 3-4 puntos con evidencia, stack, estado real, enlaces y texto alternativo de la captura, en DE/EN/ES.
- Aceptación: ninguna clave de traducción visible; paridad de claves entre `de.json`, `en.json` y `es.json`.
- Validación: test de paridad de claves y de ausencia de claves visibles.

**RF-PRJ-03** — Si un repositorio es privado, el sistema no mostrará enlace de código.
- Aceptación: `dnamar` sin `repo`; ningún enlace a GitHub devuelve 404.
- Validación: comprobación HTTP de todos los enlaces externos de proyectos (Fase 6).

**RF-PRJ-04** — El sistema mostrará el estado real de cada proyecto: `production`, `demo`, `staging`, `lab` o `in-development`.
- Aceptación: `helpdesk-ai` = `demo`; `reservafacil` = `in-development`; etiqueta localizada en DE/EN/ES; la ficha y la tarjeta usan la misma etiqueta.
- Casos límite: filtros por categoría no cambian; estado desconocido no compila (tipo `ProjectStatus` ampliado).
- Validación: typecheck + test de etiquetas por idioma.

**RF-PRJ-05** — El sistema incluirá la ficha de ReservaFácil con su estado `in-development`, indicando expresamente que las reservas aún no están implementadas.
- Contenido permitido (Verified en README y web): app multiempresa de reservas para peluquerías; PWA DE/EN/ES; Next.js 16, Supabase con RLS; especificación y plan aprobados; entorno de trabajo hecho; cuentas y login disponibles; reservas no implementadas.
- Contenido prohibido: clientes reales, pagos, SMS, calendario funcional, pruebas E2E de reservas (no verificado).
- JSON-LD: tipo `CreativeWork` mientras esté en desarrollo (decisión del propietario); pasará a `SoftwareApplication` cuando las reservas funcionen y se verifiquen.
- Enlaces: web `https://reservafacil-sigma.vercel.app` y repo público `vidal-renao/reservafacil`.
- Captura: **Unknown** (requiere captura sin datos sensibles); si no existe, la ficha va sin imagen.
- Validación: test de ficha en 3 idiomas, sin overflow en 360 px.

**RF-PRJ-06** — El sistema no mostrará MatchPoint AI.
- Aceptación: no existe entrada en `PROJECTS` ni ficha; `/{locale}/projects/matchpoint-ai` devuelve 404 y no aparece en el sitemap; sin texto huérfano en `messages/*.json`.
- Decisión: `/{locale}/projects/matchpoint-ai` responde 404 limpio, sin redirección.
- Casos límite: enlaces internos o CV que citen MatchPoint (a buscar en Fase 5).
- Validación: tests de 404 y sitemap.

**RF-PRJ-07** — El sistema enlazará los repositorios públicos de jobpilot-ai y flowpilot-ai.
- Aceptación: `repo` apunta a `https://github.com/vidal-renao/jobpilot-ai` y `.../flowpilot-ai`; abren sin error.
- Condición previa: revisión de ambos README para no exponer nada que no convenga (**Pending**).

**RF-PRJ-08** — El sistema enlazará HelpDesk AI a `vidal-renao/helpdesk-ai-ticket-system`.
- Nota: esta corrección está en un PR aparte (`chore/helpdesk-repo-name`); el estado de ese PR es **Unknown**. Si ya está fusionado, no se repite.

**RF-PRJ-09** — El orden y la agrupación reflejarán los dos pilares (sistemas/infraestructura y software/IA) y destacarán HelpDesk AI, JobPilot AI y FlowPilot AI.
- Aceptación: `featured` = helpdesk-ai, jobpilot-ai y flowpilot-ai (decisión del propietario); `m365-lab` pierde `featured` y pasa a la lista normal del pilar de sistemas; el resto agrupado por pilar.
- Riesgo: la web de FlowPilot AI es hoy casi vacía (título y versión); su ficha debe apoyarse en el repo público y no prometer lo que la URL no muestra (**Unknown** qué se puede enseñar).
- Validación: test de orden y de `featured`.

**RF-CNT-01** — Cuando existan testimonios, el sistema los mostrará solo si hay consentimiento escrito de cada persona citada.
- Decisión: el propietario declara en chat (2026-12-09) que tiene consentimiento de ambas personas; los dos testimonios se mantienen sin cambios. El consentimiento no ha sido verificado por mí (**Unknown**) y no se guarda en el repo.

### 4.2 Alineación

**RF-ALN-01** — Nombre y descripción de cada proyecto coincidirán con los de su repo de GitHub, salvo diferencia aprobada.
- El sistema no modifica GitHub. Entregable: tabla de diferencias en `docs/qa/` con propuesta de texto (por ejemplo, descripción y topics de `matchpoint-ai`, `aura-ai`, `solarpilot`, `m365-enterprise-lab`).

**RF-ALN-02** — Las discrepancias con LinkedIn y CV se listan, sin decidir cuál manda. El titular del portfolio no cambia.
- Validación: sección actualizada del mapa de alineación; CV y LinkedIn **Pending** hasta leerlos.

### 4.3 Marca

**RF-BRD-01** — La marca usará tokens únicos de `app/globals.css` y el mark `ve-mark` refinado en cabecera, favicon, Apple touch icon, manifest e imagen OG.
- Aceptación: variantes entregadas (color, monocromo, invertida, tamaño pequeño legible); sin colores sueltos fuera de tokens.
- **Condición:** antes de reemplazar el mark en cualquier entorno publicable se muestra al propietario el antes/después y se espera su aprobación.
- Validación: revisión visual a 16, 32, 180 px; test de presencia de iconos.

**RF-BRD-02** — Todas las combinaciones de texto y fondo cumplirán contraste WCAG 2.1 AA.
- Validación: Lighthouse accesibilidad (suelo 100) + axe + revisión de pares de tokens (**Pending** axe).

### 4.4 SEO

**RF-SEO-01** — Cada página tendrá título, descripción, canonical, `hreflang` de/en/es + x-default y Open Graph/Twitter propios por idioma.
- Estado actual: **Implemented** en la rama; sin validar en producción.
- Aceptación: tests existentes (`seo-indexability`, `project-detail-seo`) siguen en verde; verificar el canonical contra el dominio de producción (hoy Lighthouse lo marca en local, causa **Unknown**).

**RF-SEO-02** — Habrá JSON-LD válido: `Person`/`ProfilePage` (existente) y un `ItemList` de proyectos en la portada, con tipos de software solo para proyectos verificados.
- Estado: `ItemList` **no existe** (Verified por grep).
- Aceptación: `ItemList` con los 11 proyectos publicados, enlazando a sus fichas; `SoftwareApplication` solo para proyectos con web viva abierta; `CreativeWork` para lab y clientes (decisión previa); validado con una herramienta de datos estructurados (**Pending**).

**RF-SEO-03** — El sitemap incluirá la portada y las fichas de proyectos publicados en los tres idiomas; robots no bloqueará nada indexable.
- Aceptación: 3 portadas + 33 fichas = 36 entradas (11 proyectos: se retira 1 y se añade 1); el test que fija 36 sigue válido.

### 4.5 Frontend y accesibilidad

**RF-FE-01** — El diseño funcionará de 360 a 1440 px sin desbordes y respetará `prefers-reduced-motion`.
- Validación: capturas a 360, 768 y 1440 px en los tres idiomas con movimiento reducido.

**RF-FE-02** — Navegación y CTA serán operables por teclado con foco visible.
- Validación: tests existentes de navegación + revisión manual (**Pending**).

**RF-FE-03** — El retrato del héroe no provocará cambios de diseño visibles.
- Estado actual: CLS escritorio `/en` = 0,274 por `.hero-portrait` (**Verified** en local; causa **Unknown**).
- Aceptación: CLS < 0,1 en `/en`, `/de`, `/es` en escritorio y móvil.

**RF-CTA-01** — Habrá un CTA principal (contacto) y uno secundario (CV/GitHub/LinkedIn), coherentes entre idiomas.
- Validación: test de conversión existente + nuevo test de paridad.

### 4.6 No funcionales

**RNF-PERF-01** — Rendimiento no peor que el suelo medido; objetivos: LCP < 2,5 s y CLS < 0,1 en móvil y escritorio.
- Excepciones a mejorar: LCP móvil de la ficha HelpDesk (2,68 s) y CLS del héroe (0,274).
- Validación: mismo script de baseline (`docs/qa/run-baseline.ps1`) antes y después; variación ±5 puntos de rendimiento se considera ruido (una pasada por página; **Unknown** la varianza real).

**RNF-SEG-01** — Sin secretos en el repositorio ni en el bundle; el formulario de contacto no cambia de comportamiento.
- Validación: búsqueda de secretos, `npm run audit`, `contact-release-gate` y `contact-personalized-success` en verde.

**RNF-I18N-01** — Ninguna clave visible; DE/EN/ES completos para todo el contenido nuevo.
- Los textos DE los redacto en registro profesional suizo y los marco para revisión del propietario.

**RNF-TST-01** — Las pruebas existentes se actualizan, no se borran; el E2E mantiene 0 fallos.
- Suelo: 328 passed · 58 skipped · 0 failed.

**RNF-DOC-01** — La documentación refleja la realidad del repo.
- Crear `MEMORY.md` (no existe); corregir la mención a Framer Motion en `CLAUDE.md`; añadir `CHANGELOG.md` si no existe; registrar decisiones en `docs/journal/` y `docs/adr/` si procede.

## 5. QA de la especificación (Fase 3)

Ambigüedades y contradicciones
1. **Framer Motion** aparece en `CLAUDE.md` y en el Prompt Maestro pero no está instalado: se corrige la documentación (RNF-DOC-01), sin añadir la dependencia.
2. **Next.js 15 vs 16:** `CLAUDE.md` habla de 15+, el repo usa 16: sin conflicto; se documenta.
3. **Color de fondo:** `CLAUDE.md` dice `#060606` y el prompt `#080e1c`: **Unknown** cuál rige hasta leer `globals.css`; la fuente de verdad será el token existente.
4. **Retirar una ficha publicada** (MatchPoint): ya decidido; su URL pasará a 404. Si estaba indexada, conviene decidir 404 o redirección a la sección de proyectos (**Unknown**: indexación real). Propuesta: 404 limpio salvo que Search Console muestre tráfico.
5. **Estado `in-development`:** amplía el tipo y toca filtros, JSON-LD y tests; riesgo bajo. Decidido: `CreativeWork` en el JSON-LD mientras esté en desarrollo.

Dependencias y compatibilidad: sin dependencias nuevas; Next 16, React 19, Tailwind 4, next-intl 4, Zod 4 sin cambios.

Riesgos
- Medición con una sola pasada y en local (varianza desconocida).
- SEO nuevo de la rama `feat/project-detail-seo-2026-12` posiblemente no desplegado (**Unknown**).
- `origin/main` avanzó; conviene rebase antes del PR (**Pending**, requiere tu autorización para fetch/merge).
- Capturas de ReservaFácil pendientes (**Unknown**).

Unknown que bloquean implementación
- Qué puede enseñar la ficha de FlowPilot AI dado que su web es casi vacía (RF-PRJ-09).
- Estado del PR del enlace de HelpDesk (RF-PRJ-08).

## 6. Decisiones cerradas en la entrevista (2026-12-09)

1. Insignias: HelpDesk AI, JobPilot AI y FlowPilot AI; `m365-lab` sin `featured`.
2. Testimonios: se mantienen (consentimiento declarado por el propietario, no verificado).
3. MatchPoint AI: 404 limpio.
4. ReservaFácil: `CreativeWork` en JSON-LD mientras esté en desarrollo.

## 7. Aprobación

PUERTA 1: la implementación no empieza hasta que el propietario apruebe esta especificación por escrito. Después: plan técnico (Fase 4, máximo 10 tareas) y su propia aprobación (PUERTA 2).

© VIDAL ECOSYSTEM
