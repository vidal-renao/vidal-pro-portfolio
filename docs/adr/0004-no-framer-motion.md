# ADR-0004 — Sin Framer Motion

- **Estado:** Aprobado por el propietario · **Fecha:** 2026-12-10

## Decisión
No se añade Framer Motion. El estándar global lo menciona como referencia, pero el repositorio no lo instala y `AGENTS.md` prohíbe asumirlo sin necesidad concreta aprobada. Animaciones: CSS mínimo con `prefers-reduced-motion`.

## Consecuencias
- Menos JS en cliente; coherente con el trabajo de rendimiento (T7: el coste restante es JS de hilo principal).
- `CLAUDE.md` del repo corregido (tabla de stack, animaciones, proyectos activos).
- El estándar maestro (`VIDAL ECOSYSTEM/CLAUDE.md`) **no** se ha tocado: Pending, decide el propietario.
