# SPEC — QR del portfolio, tarjeta de primera visita e idiomas sin nivel (2026-12)

**Estado:** Aprobada por el propietario (16 dic 2026, 10:54). Implementada en la rama `feat/portfolio-qr-2026-12`; pendiente de revisión y fusión.
**Nota:** versión reconstruida en el repositorio a partir de las decisiones aprobadas; la versión larga (v5, con plan por tareas) vive en la carpeta local del propietario.

## Decisiones del propietario
- QR en la sección Contacto, visible en DE/EN/ES, con pie traducido y descargable (SVG + PNG ≥ 1024 px).
- El QR apunta solo a `SITE.url` (sin parámetros).
- Además, tarjeta con el QR la primera vez que alguien abre la web.
- Sin niveles de idioma en lo público: solo Deutsch · English · Español. Los niveles quedan solo en los CV (PDF/Word/vista de impresión). El nivel del curso ECAP (B2.1/B2.2) también solo en CV.
- Solo 3 enlaces públicos de perfil: portfolio, LinkedIn y GitHub. Bold.pro no debe aparecer.
- `/api/career-profile` (JobPilot) no cambia (schemaVersion 1).
- Móvil (revisado 16 dic): en lugar de barra compacta, tarjeta abierta adaptada al tamaño (hoja inferior sobre la barra fija en móvil; esquina inferior derecha desde 768 px; el QR se reduce en pantallas bajas).

## Requisitos
| ID | Requisito | Verificación |
|---|---|---|
| QR-01 | El QR codifica exactamente `SITE.url` | unit + decodificación OpenCV del PNG y del SVG |
| QR-02 | Pie traducido EN/DE/ES junto al QR | E2E ×3 idiomas |
| QR-03 | Generado en servidor, sin servicio externo | revisión de código, CSP sin cambios |
| QR-04 | Descargas `vidal-ecosystem-portfolio-qr.svg/.png`, PNG ≥ 1024 px | unit + E2E |
| QR-05 | Nivel de corrección M, zona de silencio ≥ 4 módulos, ≥ 176 px en pantalla, baldosa clara | unit + E2E |
| QR-06 | `role="img"` + etiqueta, botones ≥ 44 px | E2E |
| QR-07 | Contenido únicamente desde `SITE.url` | revisión |
| QR-09 | Tarjeta de primera visita solo en cliente, tras ~3 s, no está en el HTML del servidor | E2E |
| QR-10 | Marca local `vidal-qr-seen-v1` (try/catch); sin almacenamiento utilizable → no se muestra | unit + E2E |
| QR-11 | Se cierra con botón y `Esc`, sin tomar el foco | E2E |
| QR-12 | No aparece en `/cv`, `/print`, `/privacy` | unit + E2E |
| QR-13 | `/privacy` en DE/EN/ES menciona la marca local | revisión de textos |
| QR-14 | PageSpeed móvil ≥ 95 tras el despliegue | Pending (preview/producción) |
| LANG-01 | Web pública sin niveles; CV con niveles | unit + E2E |
| LINK-01 | `sameAs` = LinkedIn + GitHub | revisión (sin cambios) |
| LINK-02 | Sin Bold.pro en el repositorio | grep |

## Fuera de alcance / acciones del propietario
Borrar el perfil de Bold.pro, revisar idiomas y enlaces de LinkedIn, pedir a Google que actualice resultados, decidir el dominio antes de imprimir QR (hoy apunta a `vercel.app`; un dominio propio tiene coste y requiere aprobación).

## Revisión de diseño (16 dic, aprobada por el propietario)
Tarjeta pequeña de estilo sobrio suizo (filete de marca, logo, nombre y cargo, QR de 112 px, pie traducido, Compartir). Se recoge sola a los 12 s o al pasar ~80 % de la primera pantalla; el icono QR de la cabecera la reabre cuando se quiera (con foco en Cerrar y sin recogida automática). Sin botón «Acceder» (ya se está en la web) y sin descargas en la tarjeta (quedan en Contacto).
