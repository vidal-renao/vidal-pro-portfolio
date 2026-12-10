# Mapa de alineación — Portfolio ↔ GitHub ↔ CV ↔ LinkedIn

Fecha: 2026-12-09 · Rama: `feat/portfolio-v3-2026-12` · Requisitos: RF-ALN-01, RF-ALN-02 (`docs/specs/VE-PORTFOLIO-V3.md`)

Criterio rector del propietario: portfolio, CV y carta no pueden diferir en datos.
Este documento **no modifica** nada. Solo registra lo comprobado y propone correcciones que requieren decisión del propietario.

## 1. Fuentes y estado de verificación

| Fuente | Estado | Cómo se comprobó |
|---|---|---|
| Portfolio (`content/projects.ts`, `messages/*.json`) | Verified | Lectura del código y suite E2E en verde (388 passed, 0 failed) |
| CV generado (`lib/cv/profileContent.ts`, vista de impresión y DOCX) | Verified | Lectura del código; test `portfolio.spec` (5 proyectos en la variante fullstack) |
| GitHub (perfil y repos públicos) | Verified | API pública de GitHub, 2026-12-09 |
| CV PDF estático `public/assets/Vidal_Renao_CV_EN.pdf` | Verified (leído) | `pdftotext` sobre el archivo. Es un documento aparte del CV generado |
| LinkedIn | Unknown | No accesible desde aquí. Pendiente de que el propietario pegue su contenido (sección 6) |

## 2. Proyectos

| Proyecto | Portfolio | GitHub | CV generado | CV PDF estático |
|---|---|---|---|---|
| HelpDesk AI | demo | `helpdesk-ai-ticket-system`, público, «demo», coincide | fullstack: sí | No aparece |
| JobPilot AI | production | `jobpilot-ai`, público, coincide | fullstack: sí | No aparece |
| FlowPilot AI | staging | `flowpilot-ai`, público (README público desactualizado, ver D12) | fullstack: sí | No aparece |
| m365-lab | lab | `m365-enterprise-lab`, público, descripción genérica | systems: ninguno | No aparece |
| Invoice Auto | demo | `invoice-auto`, público, coincide | fullstack: sí | «Own Projects (Production)» ← **no coincide (D2)** |
| WAAI | staging | `waai-saas`, público, «staging showcase», coincide | no | No aparece |
| Aura AI | demo | `aura-ai`, público | fullstack: sí | No aparece |
| ReservaFácil | in-development | `reservafacil`, público, «booking features in progress», coincide | no | No aparece |
| SolarPilot | demo | `solarpilot`, público | no | No aparece |
| dnamar.ch | production | sin repo público (privado) | no (aparece en experiencia) | Aparece en experiencia |
| NATURÆ | production | sin repo público | no | No aparece |
| MatchPoint AI | **retirado** | `matchpoint-ai` sigue **público**, descripción «matchpoint-ai» | retirado | «Production» ← **no coincide (D1)** |
| Parcel Tracker / cv-platform | no está en el portfolio | `cv-platform` público | no | «Production» ← **no coincide (D2)** |

## 3. Discrepancias

Gravedad: **Alta** = afirmación posiblemente falsa o contradictoria frente a un reclutador. **Media** = inconsistencia visible. **Baja** = cosmética.

| ID | Gravedad | Hallazgo | Propuesta (Proposed) | Decisión del propietario |
|---|---|---|---|---|
| D1 | Alta | El PDF estático lista MatchPoint AI como proyecto en producción. El portfolio lo retiró y su repo sigue público | Regenerar o retirar el PDF estático. Decidir si el repo `matchpoint-ai` pasa a privado | Pending |
| D2 | Alta | El PDF estático marca Invoice Auto y «Parcel Tracker» como «Production». El portfolio indica Invoice Auto = demo, y Parcel Tracker no figura | Alinear estados con el portfolio, o decidir si cv-platform/Parcel Tracker se publica | Pending |
| D3 | Alta | El PDF dice «CCNA-certified» y «CCNA certified». El portfolio dice «CCNA training» (2013). Regla del propietario: no presentar el curso Cisco como certificación profesional sin acreditación | Cambiar a «CCNA training» en el PDF | Pending |
| D4 | Alta | El PDF indica «German B2 Professional». Regla del propietario: B2 está en formación, no es certificación obtenida | Redactar como nivel en curso. Confirmar el texto exacto con el propietario | Pending |
| D5 | Alta | El PDF sitúa «D'Namar GmbH, 2023–Presente, Freelance» como experiencia laboral. El portfolio recoge «Proyectos propios 2025–Presente» e «Integración profesional y formación continua desde julio 2023» | El propietario debe fijar el posicionamiento y las fechas. No lo decido yo | Pending |
| D6 | Alta | Métricas distintas para Lutelco. PDF: ~200 usuarios, 3 sedes, ~180 cuentas AD, ~30 % menos tickets, <4 h. Portfolio: 500+ usuarios. El PDF también escribe «Lutelco Facilities» y el portfolio «Lutelco Instalaciones SL» | Confirmar las cifras reales y unificar nombre y métricas | Pending |
| D7 | Media | «RSC – Redes, Sistemas y Comunicacion» en el PDF y en el perfil del propietario. El portfolio usa «NSC — Networks, Systems & Communications» | Confirmar la denominación correcta y unificar | Pending |
| D8 | Media | El PDF dice «7+ years». El CV generado dice «over a decade in IT» | Unificar la cifra con el cálculo real de años | Pending |
| D9 | Media | El PDF afirma «100/100 Lighthouse» para dnamar.ch y «zero downtime since go-live». No hay evidencia en este repositorio | Medir o retirar. No reutilizar cifras sin verificar | Unknown |
| D10 | Media | Tres titulares distintos. PDF: «IT Infrastructure · Cloud · Systems · AI Development». Portfolio: «Fullstack Developer & IT Specialist». GitHub bio: «Fullstack Software Developer & Cloud/SysAdmin» | Elegir un titular común o justificar uno por perfil | Pending |
| D11 | Media | El PDF declara «Work Permit: Ausweis B (5 years)» y «no sponsorship required». El portfolio no lo recoge | Confirmar vigencia antes de reutilizar | Unknown |
| D12 | Baja | El README público de FlowPilot sigue en «Fase 1 esqueleto» y su MEMORY.md indica B1–B4 cerrados | Actualizar el README del repo (fuera del alcance de este PR) | Pending |
| D13 | Baja | El PDF omite SPRINET y la etapa web freelance 2016–2017, y describe Vodafone como «Fiber Optic Technician», no «Fiber Optic & Datacenter Technician (Contractor)» | Unificar con el portfolio | Pending |
| D14 | Baja | La descripción de `vidal-pro-portfolio` en GitHub dice «Lighthouse accessibility 100». No está contrastado con la línea base de este trabajo | Contrastar con `docs/qa/portfolio-baseline.md` y la validación final | Unknown |

## 4. Repos públicos que no están en el portfolio

Coherente con las decisiones del propietario (no publicar todavía): `ai-operations-hub`, `core-agent-engine`.

Sin decisión registrada: `cv-platform`, `fieldforce-pro`, `plataforma-ch-mvp`, `vidal-helpdesk-mcp`, `ai-directory`, `intune-autopilot-lab`, `graph-employee-onboarding`, `hybrid-identity-ticket-automation`, `m365-graph-dashboard`, `alpenlogik-infra`.
La experiencia del portfolio menciona el laboratorio de identidad híbrida y el de Microsoft 365, pero el portfolio solo enlaza `m365-enterprise-lab`.

## 5. Lo que ya está alineado (Verified)

- Los cinco proyectos de la variante fullstack del CV generado salen de `content/projects.ts`; no hay copia independiente.
- Los repos enlazados desde el portfolio están todos en la lista de repos públicos (test `PUBLIC_REPOS`).
- Estados de HelpDesk AI, FlowPilot AI, WAAI, ReservaFácil y Aura AI coinciden con las descripciones públicas de GitHub.

## 6. LinkedIn (Pending)

Para completar la comparación hace falta que el propietario pegue, desde su perfil:
titular, extracto «Acerca de», experiencia (cargo, empresa, fechas), proyectos, certificaciones y idiomas.
Se comparará contra las secciones 2 y 3 sin modificar nada.

## 7. Qué no se hizo

- No se modificó el PDF estático, ni GitHub, ni LinkedIn.
- No se verificaron métricas de empleos anteriores (D6, D9): requieren confirmación del propietario.
