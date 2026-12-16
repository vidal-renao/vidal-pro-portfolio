# QA — Proceso de construcción de FlowPilot AI (rama `feat/flowpilot-process-2026-12`)

| Comprobación | Resultado |
|---|---|
| Pruebas nuevas antes del código | Verified: 6 unit fallaban (rojo) |
| `npm run test:unit` | Verified: 78/78 |
| `npm run lint` · `npm run typecheck` · `npm run build` | Verified: sin errores |
| E2E `flowpilot-process` + `project-detail-seo` (desktop y mobile) | Verified: 62/62 |
| Revisión visual (390 px y 1440 px, DE) | Verified: legible, sobrio, sin solapes |
| Datos contrastados con el repo `flowpilot-ai` | Verified: ADR-0001/0008, `docker/README.md`, `ci.yml` (RLS, E2E, Trivy), 15 ADR |
| Regresión E2E completa | Verified: 562 pasan, 0 fallos, 58 omitidas (proyecto no aplicable); `npm run audit`: 0 vulnerabilidades |
| Indexación en Google | Pending: solicitar tras publicar (cuota diaria) |
