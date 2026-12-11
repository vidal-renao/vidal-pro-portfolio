# MEMORY — vidal-pro-portfolio

Estado: rama `feat/portfolio-v3-2026-12`, sin merge ni deploy. Fuente de verdad: `docs/specs/VE-PORTFOLIO-V3.md`, `docs/plans/VE-PORTFOLIO-V3-PLAN.md`, `docs/adr/`, `docs/qa/`.

## Decisiones del propietario (2026-12)
- MatchPoint AI fuera del portfolio. HelpDesk = demo. ReservaFácil = `in-development`, no cuenta en el contador.
- Core Agent Engine y AI Operations Hub: no se publican hasta desarrollarlos.
- Sin Framer Motion. Headline sin cambios. Marca: refinar la existente (A+).
- dnamar: sin enlace de código. Testimonios: mantener solo con consentimiento.
- El propietario ejecuta Git y los scripts PowerShell. Nada de merge/deploy sin permiso expreso.
- B2 de alemán y CCNA son formación en curso, no certificaciones.

## Estado verificado (suite completa tras T8b)
lint 0, typecheck 0, build 0, Playwright 430 passed / 58 skipped / 0 failed.

## Generador de CV (2026-12-10)
- PR A #44 y PR B #45 mergeadas a `main`; PR C (Word con paridad, atajo en Contacto, QA/ADR) en rama `feat/cv-generator-word`. Ver `docs/adr/0006-cv-generator.md` y `docs/qa/cv-generator-validation.md`.
- Decisión del propietario: General condensado a 2 páginas; Sistemas = M365 Lab + HelpDesk AI; `/cv` sin enlace en cabecera y `noindex`.

## Personalización del CV (2026-12)
- Spec aprobada `docs/specs/cv-customization-2026-12.md` (CV-01..CV-11). Bloques 1 y 2 en `main` (PR #54, #55): foto, idioma compacto, cabecera, densidad, plantillas classic/minimal.
- Bloque 3 (rama `feat/cv-sections-2026-12`): `sections=` (lista blanca, orden, mínimo perfil o experiencia), UI con casillas y flechas ↑↓, recuerdo en `localStorage` (la URL manda), botón Restablecer. Ver `docs/qa/cv-sections-2026-12.md`.

## Pendiente
- Decisiones D1–D14 del mapa de alineación (CV PDF, repo `matchpoint-ai`, LinkedIn).
- Revisión por el propietario de los textos DE/ES/EN de ReservaFácil.
- Regenerar banners con la marca A+.
- LCP móvil (2,8 s) y medición en producción.
