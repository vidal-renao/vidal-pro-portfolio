# ADR-0001 — Estado de proyecto `in-development`

- **Estado:** Aprobado por el propietario (spec VE-PORTFOLIO-V3) · **Fecha:** 2026-12-10

## Contexto
ReservaFácil existe como repositorio y un despliegue en Vercel, pero las reservas no están implementadas. Los estados existentes (`production`, `demo`, `lab`, `client`) no lo describían sin exagerar.

## Decisión
Añadir `ProjectStatus = "in-development"`. Se trata como `CreativeWork` (no `SoftwareApplication`) y **no cuenta** en el contador del hero (`countsAsProject` excluye `lab` e `in-development`). Los textos no usan la palabra «producción».

## Consecuencias
- Positivo: el portfolio no afirma más de lo verificable.
- Coste: dos claves de traducción por idioma (`ui.projects.status`, `ui.projectDetail.open`) deben mantener `in-development`.
- Revisión: cuando las reservas estén implementadas y validadas, cambiar el estado por decisión del propietario.
