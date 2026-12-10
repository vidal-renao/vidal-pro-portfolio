# PLAN-CV-GEN-001 — Plan técnico del generador de CV

© VIDAL ECOSYSTEM · Estado: **Proposed** · Spec: SPEC-CV-GEN-001 v0.4 · Fecha: 2026-12-10

## Arquitectura afectada

- Nuevo: `lib/cv/cvData.ts` (contacto, enlaces, ubicación, permiso: fuente única), `lib/cv/options.ts` (Zod), `lib/cv/themes.ts` (paletas, contraste, tokens por plantilla), `components/features/cv/` (renderizador único + 3 plantillas + controles), `app/[locale]/cv/page.tsx`.
- Modificado: `lib/cv/profileContent.ts` (perfil `general`), `app/[locale]/print/page.tsx` y `lib/cv/buildCvDocx.ts` (usan los mismos datos y opciones), `app/api/download/route.ts` (opciones validadas), navegación, `sitemap`, `messages/{es,de,en}.json`.
- Sin cambios de base de datos, sin servicios externos, sin dependencias nuevas previstas (si Word lo exige, se propone y se aprueba antes).

## Tareas (10) y fases/PR

**PR A — Datos y validación**
1. Datos de contacto centralizados (`cvData.ts`); `print` y Word los consumen; tests.
2. Perfil `general`: plan de roles, competencias, proyectos (3–4) y certificaciones; resumen redactado con frases existentes (**aprobación tuya antes de publicar**); tests de selección.
3. Validación Zod de opciones (perfil, plantilla, paleta, color, foto, forma, idioma, email, carnet fijo) con valores por defecto seguros; tests.

**PR B — Interfaz, plantillas y PDF**
4. Temas: 10 paletas, color propio, utilidad de contraste ≥ 4.5:1; tests.
5. Renderizador único de contenido + plantillas ATS, Moderna y Ejecutiva; bullets XYZ sin cifras nuevas (los textos modificados se te muestran antes).
6. Foto opcional (activar/quitar, forma circular/rectangular/marco) y cabecera premium por plantilla.
7. Página `/[locale]/cv`: controles, vista previa A4 en vivo con contador de páginas, parámetros en la URL, enlace «CV» en navegación y acceso desde contacto; `hreflang`, sitemap, metadatos; accesibilidad por teclado.
8. PDF: `print` usa el mismo renderizador; `@page`, condensación a 2 páginas con aviso (FR-12); regresión del CV actual.

**PR C — Word y cierre**
9. Word con paridad de plantilla (tabla con celda sombreada, color, foto); pruebas de apertura.
10. Validación y documentación: unitarios, integración (3 plantillas × 3 perfiles × 3 idiomas × 2 emails), E2E Playwright, extracción ATS (`pdftotext`), test de coherencia con `messages/*`, capturas visuales, `docs/qa/`, ADR, `CHANGELOG.md`, `MEMORY.md`.

## Método

TDD en cada tarea (test → fallo esperado → implementación → refactor). Una rama y un PR por fase; scripts PowerShell con confirmaciones; CI y vista previa de Vercel antes de proponerte el merge. **Ningún merge ni despliegue sin tu autorización expresa.**

## Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| PDF por impresión varía según navegador | Probar Chrome/Edge/Safari; márgenes y `@page` fijos |
| Paridad Word | Tablas simples, fuentes seguras, pruebas de apertura; diferencias en `docs/qa/` |
| 2 páginas en DE con 3 perfiles | Condensación automática y aviso |
| Textos nuevos (resumen General, bullets XYZ) | Solo frases existentes; los muestro antes de publicar |
| Cambio de ubicación futuro | Un único dato en `cvData.ts` |

## Criterio de terminado

Cada requisito de la spec con evidencia de validación en `docs/qa/`; CI en verde; vista previa revisada; producción solo tras tu autorización.
