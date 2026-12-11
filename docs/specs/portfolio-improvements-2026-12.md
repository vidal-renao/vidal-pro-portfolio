# Mejoras del portfolio 2026-12 — Especificación y plan

Propietario: Vidal Reñao Lopelo · VIDAL ECOSYSTEM. Etiquetas: Verified · Implemented · Proposed · Pending · Unknown.

## Contexto
Auditoría de contenido del 2026-12-11 (solo lectura) y entrevista con el propietario: audiencia mixta (reclutadores y pymes), prioridad contenido correcto, analítica sin cookies, alcance equilibrado. El estado técnico ya cubierto por VE-PORTFOLIO-V3 (SEO, hreflang, JSON-LD, CLS con `display: optional`, accesibilidad 100) no se repite.

## Requisitos
- **RF-CON-01** Los certificados públicos no exponen documentos de identidad. Aceptación: `Diplom.pdf` sin número de pasaporte. Estado: **Verified** (PR #49, producción).
- **RF-CON-02** Las fechas y cifras del portfolio coinciden con la documentación aportada: CCNA 2013; "7+ años". Estado: **Verified** (PR #49).
- **RF-CON-03** Las afirmaciones técnicas (Docker, Veeam/Acronis, etc.) se mantienen por confirmación expresa del propietario (2026-12-11). Estado: **Verified** (decisión registrada). ASIR: **Pending** hasta recibir el título original. Equiparación «comparable al Informatiker/in EFZ»: **Pending** (decisión del propietario).
- **RF-ANA-01** Cuando un visitante cargue una página de un despliegue de producción, el sistema registrará la visita con Vercel Web Analytics, sin cookies y sin banner de consentimiento. Aceptación: el componente solo se renderiza con `VERCEL_ENV=production`; previews, CI y local no envían nada. Validación: E2E `analytics-notice.spec.ts`.
- **RF-ANA-02** El pie de página informa de la estadística sin cookies en DE/EN/ES. Validación: mismo E2E.
- **Seguridad/CSP:** el script se sirve desde `/_vercel/insights` (mismo origen); la CSP actual no cambia. Sin declaración de cumplimiento legal; una política de privacidad completa queda **Proposed**.

## Plan (4 tareas)
1. Dependencia `@vercel/analytics` y componente en el layout (solo producción).
2. Aviso en el pie (claves `ui.footer.analytics` en 3 idiomas).
3. Test E2E del aviso y de la ausencia de peticiones fuera de producción.
4. Validación (tsc, unit, CI) y publicación con autorización.

## Fuera de alcance / Proposed
Rediseño del héroe («impacto»): requiere decisión visual del propietario con propuestas A/B. Página de privacidad completa. Alta del proyecto en Vercel Analytics (ajuste de Vercel: lo activa el propietario).
