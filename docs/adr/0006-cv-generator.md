# ADR-0006 — Generador de CV (renderer único, plantillas y Word con paridad)

- **Estado:** Implementado (PR A #44, PR B #45, PR C) · **Fecha:** 2026-12-10 · **Spec:** `docs/specs/cv-generator.md` (SPEC-CV-GEN-001)

## Contexto
El CV existía como vista de impresión (PDF) y un generador Word independiente, con textos y reglas duplicados, un único diseño y dos perfiles.

## Decisión
- **Una sola fuente de datos:** `lib/cv/cvView.ts` resuelve textos y selecciones por perfil/idioma; PDF (`CvDocument`) y Word (`buildCvDocx`) solo maquetan.
- **Plantillas por CSS/variables** (ATS, Modern, Executive) y **tema derivado** de un color (`lib/cv/themes.ts`) con contraste WCAG ≥ 4,5 validado. Executive + petróleo conserva el diseño anterior.
- **Opciones validadas en el servidor** con Zod y valores por defecto seguros (`lib/cv/options.ts`); nada llega sin validar a CSS ni a HTML.
- **Perfil General** (tercer perfil): condensado a 2 páginas con selección explícita; `PageFit` aprieta el espaciado si aún se pasa.
- **Word con paridad:** barra lateral real (celda sombreada), colores del tema y foto recortada con `next/og` (PNG transparente; si falla, se usa el JPEG original).
- **`/[locale]/cv` es `noindex`:** herramienta parametrizable; acceso desde la caja de descarga de Contacto.

## Consecuencias
- Cambiar contenido de un perfil = un solo sitio. El test `cv-data.spec.ts` impide teléfonos/enlaces duplicados.
- El número de páginas depende de la fuente (Segoe UI no existe en CI/Linux): la comprobación E2E mide en Chromium de CI con `PageFit` activo; la comprobación final de maquetación es visual.
- Se probó primero `sharp` (no declarado, viene con Next.js): en Vercel no estaba disponible y el Word salía con el JPEG sin recortar; se sustituyó por `next/og`.

## Pendiente
- Validar a mano el Word en Microsoft Word (se probó con LibreOffice, no con Word).
- Discrepancias del PDF estático `Vidal_Renao_CV_EN.pdf` (fuera de este alcance).
