# QA — Generador de CV (SPEC-CV-GEN-001)

Fecha: 2026-12-10 · Rama PR C `feat/cv-generator-word`

| Requisito | Evidencia | Estado |
|---|---|---|
| Datos de contacto centralizados | `tests/unit/cv-data.spec.ts` | Verified |
| Opciones validadas con valores seguros | `tests/unit/cv-options.spec.ts`, E2E «invalid options» | Verified |
| Paletas, color propio y contraste | `tests/unit/cv-themes.spec.ts` | Verified |
| Perfiles: General condensado, proyectos agrupados | `tests/unit/cv-profiles.spec.ts` | Verified |
| 3 plantillas × 3 perfiles en PDF, ≤ 2 páginas | E2E `cv-generator.spec.ts` (CI) | Verified en CI (PR B, commit `d5f35a2`) |
| Word: 3 plantillas × 3 perfiles, mismos hechos que PDF | `tests/unit/cv-docx.spec.ts` (9 casos); render LibreOffice de General Modern y Executive revisado a ojo | Verified (LibreOffice); Word real: Pending |
| Descarga Word por API con opciones | E2E `cv-generator.spec.ts` | Pending (CI de la PR C) |
| Foto circular/rect/enmarcada en Word | `lib/cv/cvPhoto.ts` (`next/og`); E2E comprueba que el Word lleva `image1.png`; en la vista previa de `287f5ee` salió `image1.jpg` (sharp no disponible) | Corregido en la rama, Pending de CI |
| `/cv` noindex, enlazado desde Contacto | E2E | Pending (CI de la PR C) |

## Límites conocidos
- Maquetación medida con fuentes distintas a Segoe UI en CI y VM; revisar el PDF real en Windows.
- Word: la barra lateral deja 1 cm en blanco al pie de cada página (margen inferior).
