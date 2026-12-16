# SPEC — Proceso de construcción de FlowPilot AI (2026-12)

Estado: aprobada por el propietario el 16 dic 2026.

## Objetivo
Explicar en la página de detalle de FlowPilot AI cómo se construyó (Docker Desktop, Compose, n8n, worker, ADR), con texto propio que Google pueda indexar, sin afirmar nada que no esté en el repositorio.

## Requisitos
| ID | Requisito | Criterio de aceptación |
|---|---|---|
| FP-01 | `/{locale}/projects/flowpilot-ai` muestra «Cómo se construyó» con 5 pasos en DE/EN/ES | E2E: sección presente, 5 `li`, títulos = mensajes |
| FP-02 | Solo FlowPilot AI tiene la sección | E2E: HelpDesk y JobPilot sin `[data-project-process]`; unit: ningún otro `process` |
| FP-03 | Los datos salen del repo; sin cifras nuevas | Revisión contra ADR-0001/0008/0010/0011/0014, `docker/README.md`, `ci.yml` |
| FP-04 | Sin k3s/Kubernetes, sin niveles de idioma, sin cumplimiento legal | Unit y E2E con expresiones prohibidas |
| FP-05 | Sin desbordamiento a 320 px | E2E a 320×640 |
| FP-06 | Sin cambios en dependencias, `/api/career-profile`, CV ni sitemap | Revisión del diff |

## Fuera de alcance
Indexación en Google: se solicita tras publicar y no se puede garantizar.
