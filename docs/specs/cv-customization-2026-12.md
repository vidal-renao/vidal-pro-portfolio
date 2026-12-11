# Especificación: personalización del CV (foto, idioma, plantillas, secciones)

Estado: **Proposed** (pendiente de aprobación del propietario). Fecha: 2026-12-11. Rama prevista: `feat/cv-customization-2026-12`.
Respuestas de la entrevista: foto = forma + borde + color + filtros; idioma = control compacto DE·EN·ES; plantillas = presets + interruptores + orden de secciones; alcance = PDF y Word, URL y recuerdo en el navegador.

## 1. Auditoría (Verified en código local, commit 6893c21)
- `lib/cv/options.ts`: opciones validadas con Zod en servidor y valores seguros por defecto (`variant`, `template` ats|modern|executive, `palette`, `accent`, `photo`, `shape` circle|rect|framed, `lang`, `email`).
- Vista PDF: `components/features/cv/CvDocument.tsx` + `lib/cv/cvStyles.ts` (clases `.cv-t-*`, `.cv-photo.is-*`). Word: `lib/cv/buildCvDocx.ts`, foto recortada con `lib/cv/cvPhoto.ts` (`next/og`).
- Generador: `components/features/cv/CvGenerator.tsx`; el selector de idioma son tres botones con nombre completo.
- Hoy el borde de la foto está fijo por forma (blanco en circle/rect, color de acento en framed); no es configurable. El orden de secciones es fijo en `CvDocument.tsx`.

## 2. Requisitos (EARS)
**CV-01 Forma de la foto.** Cuando la foto está activa, el sistema permitirá elegir forma `circle`, `rounded` o `square`. Los valores antiguos de URL `rect` y `framed` se aceptan como alias (`rounded`, `square`). *Aceptación:* las tres formas se ven igual en vista previa, PDF y Word.
**CV-02 Borde.** El sistema permitirá `border=none|thin|medium` para todas las formas, incluida la circular. *Aceptación:* con `none` no hay borde ni sombra de borde; thin ≈ 1,5 pt; medium ≈ 3 pt.
**CV-03 Color del borde.** El sistema permitirá `borderColor=accent|white|dark` o un `#RRGGBB` propio, igual para todas las formas. Un valor inválido vuelve a `accent`. *Aceptación:* el color nunca llega a CSS/HTML sin validar (regex hex estricta).
**CV-04 Ajustes de foto.** El sistema permitirá `photoTone=color|mono` (blanco y negro) y `photoFocus=top|center` (encuadre). *Aceptación:* aplicados también en el recorte de Word.
**CV-05 Selector de idioma.** La página `/cv` mostrará un control compacto `DE · EN · ES` (un solo grupo, texto pequeño, sin banderas, área táctil mínima 44 px, `aria-pressed`). *Aceptación:* cambia el idioma de interfaz y del CV; accesible por teclado.
**CV-06 Plantillas.** Se mantienen `ats`, `modern`, `executive` y se añaden `classic` (una columna, cabecera con línea) y `minimal` (sin cabecera, nombre en línea). *Aceptación:* 5 plantillas, cada una con su vista previa, PDF y Word.
**CV-07 Cabecera.** El sistema permitirá `header=auto|band|line|none` (auto = la de la plantilla). *Aceptación:* `none` elimina la cabecera y conserva nombre y contacto en la primera línea de contenido; el CV sigue legible.
**CV-08 Densidad.** El sistema permitirá `density=normal|compact`. *Aceptación:* compact reduce márgenes/tamaño sin bajar de 8,5 pt; el indicador de 2 páginas sigue funcionando.
**CV-09 Secciones.** El sistema permitirá activar/desactivar y reordenar secciones mediante `sections=<lista separada por comas>` con lista blanca (`profile, competencies, projects, experience, knowledge, education, certs, languages`). Ids desconocidos se ignoran; si la lista queda vacía se usa el orden por defecto. *Aceptación:* Word y PDF muestran las mismas secciones en el mismo orden. En `modern` el orden afecta a la columna principal; la columna lateral solo admite activar/desactivar. Perfil, experiencia y contacto no pueden quitarse todos a la vez (mínimo una sección de contenido).
**CV-10 Alcance y persistencia.** Todas las opciones viajan en la URL (reproducible y compartible), se validan en servidor, y se aplican igual a vista previa, PDF y Word. La última configuración se recuerda en el navegador (`localStorage`, con `try/catch`; si falla o está vacío, valores por defecto). La URL manda sobre lo guardado.
**CV-11 Sincronía de datos.** Ninguna opción cambia hechos del CV (cargos, fechas, cualificaciones); solo presentación. El alemán B2 y el CCNA se siguen mostrando como hoy.

## 3. No funcionales
- Seguridad: toda opción entra por Zod con `.catch(default)`; colores solo hex estricto; `sections` solo lista blanca; sin HTML dinámico.
- Accesibilidad: contraste del texto sobre el color de acento sigue ajustándose (`themes.ts`); controles con etiquetas y foco visible.
- Rendimiento: sin dependencias nuevas; el recorte de foto sigue en `next/og`.
- Estilo suizo: valores por defecto sobrios (ats, sin filtros), nada nuevo se activa por sí solo. Ajuste en la implementación (bloque 1): el borde por defecto es `medium` blanco (equivale al aspecto aprobado hasta ahora: marco blanco de ~3 px en círculo y redondeada), no `none`.

## 4. Casos límite
Parámetros repetidos o vacíos; `sections` con duplicados; `borderColor` con mayúsculas o sin `#`; foto desactivada con opciones de foto presentes (se ignoran); `header=none` en `modern`/`executive` (la franja lateral/banda se sustituye por el estilo `minimal`); localStorage corrupto; CV de más de 2 páginas con `compact`.

## 5. Estrategia de validación
Unit (Playwright unit): parseo y alias de opciones, lista blanca de secciones, hex, defaults; paridad Word/PDF por plantilla×cabecera×orden (extender `cv-docx.spec.ts`). E2E: controles del generador, selector de idioma, URL↔estado, recuerdo en navegador, iframe de vista previa (ya existe `cv-preview-frame.spec.ts`). Manual: abrir un Word real en Microsoft Word (Pending, tuyo).

## 6. Plan (≤10 tareas; una PR por bloque, tú apruebas cada merge)
1. Opciones Zod ampliadas + alias + tests unit (CV-01..04, 07..10).
2. Estilos y render de foto en `CvDocument`/`cvStyles` (forma, borde, color, tono, encuadre).
3. Recorte de foto para Word con borde/tono/encuadre (`cvPhoto.ts`).
4. Cabecera y densidad en las 3 plantillas actuales.
5. Plantillas `classic` y `minimal` (print + Word).
6. Orden y visibilidad de secciones (print + Word).
7. UI del generador reorganizada en grupos (Perfil · Diseño · Foto · Secciones · Idioma/Contacto) y selector compacto de idioma.
8. Recuerdo en navegador + URL.
9. E2E + paridad Word/PDF.
10. Documentación (`MEMORY.md`, `docs/qa`, journal) e informe.

Riesgos: Word no replica todo el CSS (borde de imagen vía PNG recortado; `none` de cabecera en `modern` requiere maquetación propia); más combinaciones = más superficie de prueba (se limita con lista blanca y paridad automatizada).

Fuera de alcance de esta especificación: fichas de proyectos, laboratorio Azure (Alpenlogik), rendimiento móvil.
