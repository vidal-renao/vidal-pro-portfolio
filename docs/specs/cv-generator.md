# SPEC-CV-GEN-001 — Generador de CV del portfolio

© VIDAL ECOSYSTEM · Estado: **Proposed** (v0.4: entrevista completada; pendiente de aprobación expresa) · Fecha: 2026-12-10
Repo: `vidal-pro-portfolio` · Base: `main` en `a43c40a`

## 1. Objetivo y alcance

Ampliar la descarga de CV existente (perfil fullstack/systems, idioma, PDF/Word) con un generador personalizable: elegir plantilla y colores, ver una vista previa en vivo y descargar PDF o Word. Todo el contenido sale de los datos ya sincronizados del portfolio (`messages/*.json`, `lib/cv/*`); no se inventa nada.

**Fuera de alcance:** cartas de motivación, edición libre de textos, cuentas de usuario, guardado en servidor, nuevas dependencias de pago, cambios en la base de datos.

## 2. Estado actual (Verified, auditoría de código)

| Elemento | Ubicación |
|---|---|
| Vista de impresión (PDF vía navegador) | `app/[locale]/print/page.tsx` (`?variant=fullstack\|systems&email=…&print=1`) |
| Word | `app/api/download/route.ts` + `lib/cv/buildCvDocx.ts` |
| Contenido por perfil (roles en detalle, certIds, competencias, proyectos) | `lib/cv/profileContent.ts`, `lib/cv/cvProjects.ts`, `lib/cv/emailVariants.ts` |
| UI de descarga | `components/features/contact/CvDownload.tsx` |
| Textos | `messages/{en,de,es}.json`: `cv`, `cvSystems`, `experience` |
| Cabecera actual | azul petróleo `#134E66`, foto `/Photo.jpg` 112×128 |

Unknown: cómo se ve hoy el CV impreso en cada variante en 2 páginas reales (se medirá en la tarea 1).

## 3. Restricciones y decisiones ya tomadas

- D-1 Bullets con estructura XYZ **sin cifras nuevas**: solo datos ya verificados en el portfolio (p. ej. 500+ usuarios, 12 empleados, 290 tests).
- D-2 **3 plantillas**: ATS (una columna), Moderna (barra lateral), Ejecutiva. **10 paletas sobrias fijas** + color propio + vista previa en vivo. Salida PDF y Word.
- D-8 **Foto dinámica y opcional** según el puesto: activable/desactivable y con forma elegible; por defecto activada (regla del propietario: el CV lleva foto salvo indicación).
- D-9 **Word con la misma fidelidad que el PDF** (no una versión simplificada): barra lateral real mediante tabla con celda sombreada, colores y foto.
- D-10 **Página propia `/[locale]/cv`** con enlace «CV» en la navegación; la página de contacto conserva un acceso directo.
- D-12 **Valores por defecto de /cv:** plantilla ATS, paleta Petróleo, foto circular activada (todo modificable).
- D-13 **Perfil General:** titular «IT Systems Administrator & Full-Stack Developer»; cabecera con enlaces a portfolio web, LinkedIn y GitHub; resumen redactado solo con frases ya existentes de los resúmenes fullstack y systems y **aprobado por el propietario** antes de publicarse.
- D-14 **Datos de contacto del CV:** email elegido (Outlook/GMX), teléfono, ubicación (la actual; configurable en un único punto de datos porque cambiará) y permiso de trabajo/disponibilidad (la frase se verifica antes de reutilizarla).
- D-15 **Idioma de descarga:** selector visible en el generador (ES/DE/EN), con el idioma del sitio marcado como valor inicial editable e independiente después.
- D-17 **Permiso:** «EU citizen | Permit B» (sin plazo, para no quedar desfasado). **Carnet:** «Permiso de conducir Cat. B» se muestra siempre. **Teléfono vigente** confirmado; los datos de contacto (teléfono, ubicación, permiso, enlaces) se centralizan en un único módulo (hoy el teléfono está duplicado en `print/page.tsx` y `buildCvDocx.ts`).
- D-16 **Proyectos:** Sistemas = M365 Lab + HelpDesk AI; Fullstack = 5 proyectos de IA/SaaS; General = unión agrupada «Sistemas» / «IA y automatización» (6), en una línea cada uno para caber en 2 páginas. General se condensa: 4 puestos clave con viñetas seleccionadas, 4+4 competencias, 7 filas de conocimientos.
- D-11 **Contacto:** se mantiene la elección de email (Outlook / GMX) y se añade un perfil **General** (ver FR-13).
- D-3 **Toda la experiencia visible**: los roles relevantes al perfil primero y con detalle; el resto condensado a 1–2 líneas. Objetivo 2 páginas.
- D-4 Alemán: «Deutsch B2 · uso diario»; curso ECAP como «Kursbestätigung», nunca «certificado B2». CCNA como formación, no certificación.
- D-5 Estilo suizo sobrio: sin títulos «Senior/Architect», sin cumplimiento legal, sin cifras sin verificar.
- D-6 Foto incluida por defecto (cabecera premium, ver FR-06); el idioma del CV sigue al idioma elegido; portfolio, CV y carta deben coincidir en datos.
- D-7 Sin dependencias nuevas salvo justificación y aprobación; Next.js 16, React 19, next-intl 4, Tailwind 4 existentes.

## 4. Requisitos (EARS)

### Funcionales

**FR-01 Selección de perfil.** Cuando el usuario selecciona un perfil (fullstack o systems), el sistema mostrará la vista previa con el contenido de ese perfil: resumen, competencias, experiencia, proyectos, formación, certificaciones e idiomas.
- Aceptación: cambiar de perfil actualiza la vista previa sin recargar la página; ningún texto aparece que no esté en `messages/*`.
- Límite: perfil desconocido en la URL → se usa el perfil por defecto actual.

**FR-02 Plantillas.** El sistema ofrecerá tres plantillas (`ats`, `modern`, `executive`) y aplicará la elegida a la vista previa y a las dos descargas.
- Aceptación: las tres muestran el mismo contenido y orden de datos; solo cambian maquetación y tipografía.
- Límite: plantilla desconocida → `ats`.

**FR-03 Colores.** Cuando el usuario elige una de las 10 paletas (Petróleo, Grafito, Azul marino, Verde bosque, Burdeos, Gris pizarra, Índigo, Teal, Cobre, Monocromo) o un color propio, el sistema actualizará la vista previa al instante y usará ese color en PDF y Word.
- Aceptación: el color propio se valida como `#RRGGBB`; si el contraste del texto sobre el fondo de acento es inferior a 4.5:1, el sistema ajusta el color del texto o avisa.
- Límite: valor no válido → se ignora y se mantiene la paleta anterior.

**FR-04 Vista previa en vivo.** Mientras el usuario cambia perfil, plantilla, color o idioma, el sistema mostrará una vista previa a tamaño A4 con indicador de número de páginas.

**FR-05 Contenido completo y organizado.** El sistema mostrará toda la experiencia en secciones (Resumen, Competencias, Experiencia, Proyectos, Formación, Certificaciones, Idiomas). Los roles relevantes al perfil irán primero y con bullets; el resto, condensado a 1–2 líneas.
- Aceptación: el número de roles del CV generado es igual al de `experience`; ninguno se omite.

**FR-06 Cabecera premium con foto opcional.** El sistema ofrecerá la foto en la cabecera con forma elegible (rectangular recortada, circular, con marco en el color de la paleta) y tamaño por plantilla, junto a nombre, titular y contacto. El usuario podrá activarla o desactivarla según el puesto (p. ej. ofertas que piden CV sin foto); por defecto estará activada. En la plantilla ATS la foto se coloca fuera del flujo de texto principal.
- Aceptación: la foto se muestra por defecto; si falta el archivo, el CV se genera sin foto y sin errores.

**FR-07 Bullets XYZ y ATS.** El sistema estructurará los bullets como logro → medida → método (XYZ) usando solo datos existentes, en texto real (no imágenes), con encabezados de sección estándar y orden cronológico inverso.
- Aceptación: ningún número del CV generado que no esté ya en `messages/*`; el texto del PDF es seleccionable y se extrae en orden de lectura correcto.

**FR-08 Descarga PDF.** Cuando el usuario pulse «PDF», el sistema generará un PDF A4 con la plantilla, colores, perfil e idioma elegidos.

**FR-09 Descarga Word.** Cuando el usuario pulse «Word», el sistema generará un `.docx` con la misma plantilla, contenidos, orden, color y foto que el PDF, incluida la barra lateral real de la plantilla Moderna (tabla con celda sombreada).
- Aceptación: mismas secciones y textos que el PDF; las diferencias de maquetación residuales (saltos de página dentro de tablas, fuentes no instaladas) se documentan en `docs/qa/` y se sustituyen por fuentes seguras.

**FR-13 Perfil General y contacto.** El sistema ofrecerá, además de fullstack y systems, un perfil **General** que reúne ambas líneas (todos los roles en detalle compacto, competencias de ambas, proyectos clave) y la cabecera con los perfiles en línea ya públicos del portfolio (web, LinkedIn, GitHub). El usuario elegirá el email (Outlook o GMX) en cualquier perfil y idioma.
- Aceptación: 3 perfiles × 2 emails × 3 idiomas generan CV válidos; el email elegido es el único que aparece; los enlaces son los del portfolio.
- Límite: el perfil General se ajusta a 2 páginas con la misma regla de condensación (FR-12).

**FR-14 Ubicación y navegación.** El sistema servirá el generador en `/[locale]/cv` (ES/DE/EN), con un acceso directo desde la caja de descarga de CV de la página de contacto (sin enlace nuevo en la cabecera: los botones «Descargar CV» existentes siguen apuntando a esa caja) y `noindex` por ser una herramienta con infinitas combinaciones; los parámetros de la URL (perfil, plantilla, color, foto, idioma, email) permitirán compartir la configuración.
- Aceptación: la página funciona sin JavaScript para la descarga básica (enlaces a PDF/Word); `sitemap`, `hreflang` y metadatos se actualizan; no se rompe `/print` ni las URLs actuales.

**FR-10 Idioma.** El sistema ofrecerá un selector de idioma de descarga (ES/DE/EN) siempre visible y generará el CV completo en el idioma elegido, con la terminología propia de cada uno. La vista previa y ambas descargas usan ese mismo idioma.
- Aceptación: cambiar el idioma del sitio no cambia el del CV ya elegido; el selector parte del idioma actual del sitio solo como valor inicial editable (D-15).

**FR-11 Recordar elección.** Si el navegador lo permite, el sistema recordará plantilla y color en el propio navegador; si falla, usará los valores por defecto.

**FR-12 Longitud.** Si el contenido supera 2 páginas, el sistema condensará primero los roles no relevantes y avisará de cuántas páginas resultan; no recortará datos sin avisar.

### No funcionales

- **NFR-01 Seguridad:** parámetros validados con Zod en servidor (`variant`, `template`, `accent`, `lang`, `photo`); lista de valores permitidos; sin inyección de CSS ni HTML desde el parámetro de color; sin secretos en cliente. No se guarda ningún dato del usuario.
- **NFR-02 Privacidad (nDSG):** el CV contiene datos personales del propietario ya públicos en el portfolio; el teléfono/email siguen la lógica actual de `emailVariants.ts`. No se añaden datos nuevos ni analítica nueva.
- **NFR-03 Rendimiento:** la vista previa responde al cambio de opciones en ≤ 200 ms; la generación del PDF/Word ≤ 5 s; sin empeorar LCP ≤ 2.5 s ni CLS = 0 en la home.
- **NFR-04 Accesibilidad:** controles operables con teclado, etiquetas, contraste ≥ 4.5:1, el selector de color con alternativa en texto (hex).
- **NFR-05 Mantenibilidad:** plantillas como datos/tema + un único renderizador de contenido; sin duplicar textos entre PDF y Word.
- **NFR-06 Compatibilidad ATS:** una columna lineal en la plantilla ATS; las otras dos documentan su riesgo ATS.
- **NFR-07 Coherencia:** un test compara los datos del CV con `messages/*` (roles, fechas, idiomas, certificaciones).

## 5. Casos límite

- Perfil, plantilla, idioma o color inválidos en la URL.
- Foto ausente o muy pesada.
- Idioma DE con textos más largos que ES/EN (cambio de paginación).
- Color propio con bajo contraste o muy claro (impresión).
- Navegador sin `localStorage`.
- Bloqueador de pop-ups en la impresión del PDF.
- Fuentes no disponibles en Word.

## 6. Validación

- Unitarios: validación Zod, contraste, selección/orden de roles por perfil.
- Integración: `/api/download` con las 3 plantillas × 2 perfiles × 3 idiomas (genera, abre, secciones presentes).
- E2E (Playwright): elegir perfil/plantilla/color → vista previa cambia → descarga funciona.
- Visual: capturas de las 3 plantillas × 2 perfiles; revisión de páginas.
- ATS: extracción de texto del PDF (`pdftotext`) y comprobación del orden.
- Coherencia de datos (NFR-07) y regresión del CV actual.
- Evidencias en `docs/qa/`.

## 7. Riesgos

| Riesgo | Mitigación |
|---|---|
| El PDF por impresión del navegador varía según navegador | Probar Chrome/Edge/Safari; fijar `@page` y márgenes |
| Word no reproduce barra lateral con fidelidad | Tablas simples; documentar diferencia (Q3) |
| 2 páginas imposibles con todos los roles en DE | Condensación automática + aviso (FR-12) |
| Color propio ilegible | Validación de contraste (FR-03) |
| Datos del CV divergen del portfolio | NFR-07 |

## 8. Decisiones del propietario (2026-12-10) y pregunta abierta

- Q1 Paletas: 10 sobrias fijas (listadas en FR-03) más color propio. Hecho.
- Q2 Foto: opcional y dinámica según el puesto, con forma elegible. Hecho (FR-06).
- Q3 Word: misma fidelidad que el PDF, no simplificado. Hecho (FR-09). Riesgo asumido: más trabajo y pruebas en Word.
- Q4 Ubicación: página propia `/cv` con enlace en la navegación (FR-14), por URL compartible, espacio para la vista previa y SEO propio.
- Q5 Contacto (ampliado en D-14): se mantiene Outlook/GMX; se añade perfil General (FR-13).
- Q6 Perfil General: confirmado por el propietario (combina fullstack + systems, con enlaces a web, LinkedIn y GitHub).
- Q7 Selector de idioma: con el idioma del sitio marcado y editable (D-15). Cerrada.
- Q8 Permiso y teléfono: confirmados por el propietario (D-17). Cerrada.

Pendiente solo de aprobación: el **resumen del perfil General** (lo redacto con frases existentes y lo apruebas antes de publicar, tarea 2 del plan).

## 9. Siguiente fase

Tras aprobar esta especificación: QA de especificación → plan técnico (máx. 10 tareas) → aprobación → TDD → validación → documentación. No se implementa nada antes.
