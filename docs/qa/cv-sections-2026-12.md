# QA — CV: secciones y recuerdo en el navegador (bloque 3)

Requisitos: CV-09 (secciones) y CV-10 (alcance y persistencia) de `docs/specs/cv-customization-2026-12.md`.

## Decisiones (entrevista con el propietario)
- Orden: casillas + flechas ↑↓ (accesible por teclado, fiable en móvil). Sin arrastrar y soltar.
- Se puede quitar cualquier sección salvo que quede sin **perfil y experiencia** a la vez (mínimo una de las dos).
- Recuerdo automático en este navegador (`localStorage`, `try/catch`); la URL manda; botón «Restablecer».

## Comportamiento
- `sections=a,b,c`: lista blanca, sin duplicados, orden respetado. Ausente, vacía, inválida o repetida (`?sections=a&sections=b`) → orden por defecto.
- Formación y certificaciones, si quedan contiguas, comparten fila; si no, van por separado.
- `modern`: el orden afecta a la columna principal (perfil, proyectos, experiencia); la barra lateral solo activa/desactiva.
- Vista de impresión y Word usan los mismos ids y el mismo orden (`lib/cv/sections.ts`).

## Pruebas
| Prueba | Alcance | Estado |
|---|---|---|
| `tests/unit/cv-sections.spec.ts` | parseo, mínimo de contenido, mover/insertar, modern | Verified (VM) |
| `tests/unit/cv-docx.spec.ts` (sections) | Word: orden y ausencia por plantilla (5) | Verified (VM) |
| `tests/e2e/cv-sections.spec.ts` | impresión, entradas inválidas, modern, Word, generador, recuerdo, restablecer | Pending (solo CI) |
| Revisión visual en producción y Word real | | Pending |
