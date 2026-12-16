# Changelog

Formato basado en Keep a Changelog. Sin versión publicada aún para esta rama.

## [Unreleased] — feat/flowpilot-process-2026-12

### Añadido
- Sección «Cómo se construyó» (5 pasos, DE/EN/ES) en la página de detalle de FlowPilot AI: arquitectura híbrida, entorno local con Docker Desktop y Compose, cola y reintentos, validación y revisión, método (SDD, ADR, pruebas, Trivy). Datos tomados del repositorio público `flowpilot-ai` (ADR-0001, ADR-0008, `docker/README.md`, CI).
- Soporte opcional `projects.items.<slug>.process` en la página de detalle; solo FlowPilot AI lo usa.
- Pruebas: `tests/unit/flowpilot-process.spec.ts`, `tests/e2e/flowpilot-process.spec.ts`; spec y QA en `docs/`.

### Decisiones del propietario
- El proceso va como sección de la página de detalle (no página aparte).
- Kubernetes/k3s no se menciona (en el repo es una fase 2 prevista, no implementada).
- Sin incidentes de producción en el texto público.

## [Unreleased] — feat/portfolio-qr-2026-12

### Añadido
- QR del portfolio en Contacto (DE/EN/ES) con pie traducido y descargas SVG y PNG (≥ 1024 px), generado en el servidor con `qrcode` 1.5.4.
- Tarjeta pequeña de marca con el QR en la primera visita (marca local `vidal-qr-seen-v1`; se aparta sola a los 12 s o al pasar la primera pantalla; se cierra con × y Esc; no aparece en `/cv`, `/print` ni `/privacy`); franja baja en móvil, tarjeta en esquina desde 768 px; botón Compartir (hoja nativa o copiar enlace) e icono QR en la cabecera que la vuelve a abrir.
- Pruebas: `tests/unit/qr.spec.ts`, `first-visit.spec.ts`, `public-languages.spec.ts`, `tests/e2e/portfolio-qr.spec.ts`; spec y QA en `docs/`.

### Cambiado
- La web pública lista solo Deutsch · English · Español, sin niveles; los niveles siguen en los CV.
- La credencial pública del curso de alemán ya no muestra B2.1/B2.2 (sigue en los CV).
- `/privacy` (DE/EN/ES) menciona la marca local de la tarjeta QR.

## [Unreleased] — feat/cv-generator-word (PR C, SPEC-CV-GEN-001)

### Añadido
- Word con paridad: mismas plantillas (ATS, Modern con barra lateral real, Executive), paletas, color propio, perfil General y foto (circular/rectangular/enmarcada) que el PDF; datos desde `cvView.ts`.
- `/api/download` acepta `variant`, `template`, `palette`, `accent`, `photo`, `shape`, `email`, `locale` (validados con Zod).
- Botón Word en `/cv`; enlace «Personalizar» en la caja de descarga de Contacto.
- Pruebas: `tests/unit/cv-docx.spec.ts` (9), E2E de descarga Word, `docs/adr/0006-cv-generator.md`, `docs/qa/cv-generator-validation.md`.

### Cambiado
- Los enlaces Word de Contacto fijan `template=executive&palette=petrol` (como el PDF).
- `/cv`: título localizado, `noindex, follow`.

## [Unreleased] — feat/cv-generator-ui (PR B, SPEC-CV-GEN-001)

### Añadido
- Renderer único del CV (`components/features/cv/CvDocument.tsx`, `lib/cv/cvView.ts`) con 3 plantillas (ATS, Modern con barra lateral, Executive = aspecto anterior), 10 paletas + color personalizado y tema validado por contraste (`lib/cv/themes.ts`).
- Foto opcional (circular, rectangular, enmarcada); en ATS queda fuera del flujo de texto.
- `PageFit`: ajusta el espaciado para mantener el CV en 2 páginas y avisa al visor.
- Página `/[locale]/cv` (generador con vista previa en vivo, PDF por idioma). `noindex`, sin enlace en la navegación hasta la PR C.
- Perfil General completo en PDF: proyectos agrupados «Sistemas» / «IA y automatización».

### Cambiado
- Perfil Sistemas: proyectos M365 Lab y HelpDesk AI (los de IA siguen en Fullstack y General).
- La vista `/print` usa `parseCvOptions`; los enlaces del formulario de contacto fijan `template=executive&palette=petrol` para conservar el diseño actual. Pie «nacionalidad · carnet» en todos los perfiles.
- `robots.txt`: `Disallow` también para `/<locale>/cv`.
- Word (`/api/download`) sin cambios: el perfil General cae a Fullstack hasta la PR C.

## [Unreleased] — feat/cv-generator-data (PR A, SPEC-CV-GEN-001)

### Añadido
- `lib/cv/cvData.ts`: fuente única de teléfono, enlaces, ubicación y línea de contacto del CV (antes duplicados en `print` y Word).
- Perfil `general` (roles y viñetas = unión de Systems y Full-Stack, certificaciones de ambos, 4 proyectos) y textos `cvGeneral` ES/DE/EN pendientes de aprobación; aún sin exponer en la interfaz.
- `lib/cv/options.ts`: validación Zod de las opciones del generador con valores por defecto seguros (10 paletas, 3 plantillas).
- Tests unitarios (`npm run test:unit`, paso nuevo en CI) y `docs/specs`, `docs/plans` del generador.

### Cambiado
- Línea de permiso: «EU citizen | Permit B» (sin plazo) en ES/DE/EN; ahora aparece en la cabecera de todos los perfiles.

## [Unreleased] — feat/german-course-ecap

### Añadido
- Credencial «Deutsch Standardkurs B2.1/B2.2 — ECAP Basel (Kursbestätigung, 2026)» en grupo «Idiomas», sin enlace (PDF disponible bajo petición). `content/credentials.ts`, `messages/*`.
- Entrada `de-ecap-b2` en los certificados de ambas variantes de CV (`cv.certs`, `lib/cv/profileContent.ts`).

### Cambiado
- Idiomas: alemán «B2 · uso diario» (ES/DE/EN). No se presenta como certificado B2.
- PDF estático `Vidal_Renao_CV_EN.pdf`: sin MatchPoint ni «(PRODUCTION)», CCNA como formación, sin «100/100 Lighthouse» ni «zero downtime», alemán «B2 · daily use».
- `.gitignore`: `docs/private-certs/` (la Kursbestätigung no se publica).

## [Unreleased] — fix/remove-framer-motion-claim

### Cambiado
- Texto público «Technical Knowledge» (ES/DE/EN): se retira «Framer Motion», que no está instalado (ADR-0004). Sin cambios de código ni de dependencias.

## [Unreleased] — feat/portfolio-v3-2026-12

### Añadido
- Proyecto ReservaFácil con estado `in-development` (ES/DE/EN) y enlaces a demo y repositorio (ADR-0001).
- `ItemList` JSON-LD en la home (ADR-0002).
- Marca VE «A+» y nuevos iconos PNG (ADR-0005).
- Tests `portfolio-v3-*` (estado, proyectos, ReservaFácil, ItemList, CLS, LCP, marca, a11y).
- Documentación: spec, plan, auditoría, mapa de alineación, ADRs, informe de validación.

### Cambiado
- Orden y datos de los proyectos (11 en total); HelpDesk marcado como demo, enlace de repositorio corregido; dnamar sin enlace de código.
- Fuente Geist con `display: "optional"` (CLS 0 en local) (ADR-0003).
- Imagen de la página de detalle con `fetchPriority="high"`.
- `CLAUDE.md`: sin Framer Motion (ADR-0004).

- Descripciones meta de la home acortadas (156–159 caracteres) y título del laboratorio renombrado a «Microsoft 365 & Hybrid Identity Lab» (el repositorio `m365-enterprise-lab` conserva su nombre).
- ReservaFácil: se retiran las afirmaciones de cuentas e inicio de sesión (el README del repositorio solo confirma fase de especificación y plan aprobados, T-01 hecha, reservas sin implementar).

- `app/favicon.ico` sustituido: seguía siendo el icono por defecto de Create Next App y el `<head>` lo declara antes que el SVG y los PNG.

### Eliminado
- MatchPoint AI del portfolio y del CV generado (`lib/cv/profileContent.ts`).

### Pendiente / conocido
- LCP móvil local mediano 2,8 s frente al objetivo 2,5 s (coste en JS de hilo principal). Producción: Unknown.
- PDF estático del CV y repo público `matchpoint-ai`: discrepancias D1–D14 en `docs/qa/alignment-map.md`.
- Banners de marca con la marca antigua.
