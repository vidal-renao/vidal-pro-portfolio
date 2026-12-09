# Fichas de proyectos y SEO — especificación y plan

Estado: especificación PD-01 a PD-08, decisiones de QA y pasos 2 a 8 aprobados explícitamente por el propietario el 2026-12-09. Implementación y validación local completadas. Sin publicación.
Rama: `feat/project-detail-seo-2026-12`, desde HEAD limpio `09d00e6` de `feat/seo-hardening-2026-12`. Sin fetch por instrucción del propietario.

## Objetivo, usuarios y alcance

Ofrecer fichas indexables para clientes y reclutadores, reutilizando exclusivamente los datos existentes. Alcance: 11 proyectos × EN/DE/ES = 33 fichas, enlaces desde tarjetas, metadatos, datos estructurados y sitemap (36 entradas con las tres portadas).

## Auditoría de fuentes

Todos los proyectos tienen slug, categorías, estado, stack, URL y textos en los tres idiomas. Repo e imagen son anulables; featured y bridge son opcionales.

| Slug | Estado | Repo público declarado | Imagen |
|---|---|---|---|
| helpdesk-ai | production | Sí | Sí |
| m365-lab | lab | Sí | No |
| jobpilot-ai | production | No | Sí |
| flowpilot-ai | staging | No | No |
| invoice-auto | demo | Sí | Sí |
| matchpoint-ai | demo | Sí | No |
| waai | staging | Sí | Sí |
| aura-ai | demo | Sí | Sí |
| solarpilot | demo | Sí | Sí |
| dnamar | production | Sí | Sí |
| naturae | production | No | Sí |

Son datos verificados en el repositorio, no una comprobación nueva de disponibilidad o funcionamiento de los sitios externos. HelpDesk AI y M365 Lab tienen `bridge: true`. Los dos proyectos de categoría client son dnamar y naturae.

## QA y decisiones aprobadas

1. Usar el slug real `m365-lab`; no crear `m365-enterprise-lab` a partir del ejemplo del encargo.
2. Conservar todos los highlights existentes: cuatro para HelpDesk AI y FlowPilot AI, tres para los demás. No recortar evidencia para imponer tres puntos.
3. Usar CreativeWork para el laboratorio documentado y los proyectos client; SoftwareApplication para los demás. `applicationCategory` solo en SoftwareApplication, derivado de categorías existentes; no atribuir al laboratorio la condición de aplicación.
4. Usar etiquetas de enlace acordes con el estado: laboratorio/documentación, demo, staging o sitio. La URL del laboratorio lleva a GitHub; no presentarla como demo alojada.
5. Mantener Home y Projects del breadcrumb apuntando a `/{locale}` y `/{locale}#projects`; no inventar una página índice `/projects`.
6. Adaptar header/footer con opciones que conserven su comportamiento actual en portada: enlaces a secciones de la portada desde fichas y cambio de idioma que conserve el slug. No alterar filtros ni añadir navegación duplicada.
7. Conservar los nodos globales e IDs del grafo existente y añadir un bloque de datos de proyecto y breadcrumbs. La ProfilePage heredada seguirá identificando la portada, no la ficha.
8. Actualizar la prueba existente que exige solo tres URLs en sitemap. Verificar la precedencia real de imágenes sociales heredadas de Next.js para que la captura del proyecto aparezca en el HTML final.

## Requisitos EARS

- PD-01: Cuando se solicite una combinación válida de locale y slug, el sistema deberá devolver 200 y contenido localizado; cuando alguno sea inválido, deberá devolver 404. La compilación deberá generar las 33 combinaciones válidas.
- PD-02: Cuando se renderice una ficha, deberá mostrar el título, estado, categorías, bridge si aplica, resumen, todos los highlights, stack y captura disponible de las fuentes existentes, sin añadir afirmaciones.
- PD-03: Cuando se renderice una ficha, deberá publicar título y descripción del proyecto, canonical propio, alternates EN/DE/ES y x-default EN, e imágenes OG/Twitter de la captura o fallback social del idioma.
- PD-04: Cuando se renderice una ficha, deberá incluir BreadcrumbList y una entidad del tipo acordado con autor enlazado al Person existente, idioma, stack y URL pública declarada; no deberá publicar repositorios privados ni información personal adicional.
- PD-05: Cuando se navegue desde una tarjeta, deberá existir un enlace interno a su ficha conservando los enlaces externos y filtros; cuando se usen navegación, idioma, contacto o retorno desde una ficha, deberán llevar al destino correcto.
- PD-06: Cuando se solicite sitemap.xml, deberá contener exactamente las tres portadas y las 33 fichas, cada una con alternates completos, sin lastModified inventado.
- PD-07: Cuando se validen escritorio y móvil, las fichas deberán ser navegables por teclado, mantener jerarquía semántica y no producir overflow horizontal. Las etiquetas nuevas deberán tener paridad EN/DE/ES.
- PD-08: Durante el cambio deberán permanecer intactos los datos profesionales, dependencias, contrato career-profile v1, variantes y descargas del CV y comportamiento del filtro cliente.

## Arquitectura y plan aprobado

Next.js 16 App Router y componentes de servidor, next-intl y los tokens existentes. Página en `app/[locale]/projects/[slug]/page.tsx`; fuentes únicas PROJECTS y messages. Sin nuevas dependencias.

1. Aprobación explícita recibida para esta especificación y las decisiones de QA.
2. Añadir primero tests de rutas, 404, metadatos, JSON-LD, sitemap, enlaces y responsive; adaptar las expectativas anteriores del sitemap.
3. Implementar rutas estáticas, metadatos y ficha con componentes existentes.
4. Añadir navegación interna desde tarjetas y adaptación mínima del header/footer; preservar filtros.
5. Añadir solo traducciones de UI necesarias y ampliar sitemap automáticamente.
6. Ejecutar secuencialmente lint, typecheck, build, las tres suites SEO, E2E completa y audit. Usar Chrome instalado mediante PW_CHROMIUM_PATH si el navegador de Playwright no está disponible.
7. Revisar diff completo y documentar resultados, pruebas omitidas y riesgos pendientes. No hacer push, merge ni despliegue.
8. Al terminar y validar el trabajo, crear y validar una skill reutilizable de optimización SEO con skill-creator. Separar reglas reutilizables de detalles propios de este portfolio y conservar las autorizaciones de cada proyecto.

## Exclusiones y límites

Sin nuevos textos comerciales, métricas, certificaciones, fechas o funcionalidades de proyectos. Sin cambios de CV, experience, certifications o contratos API. No se garantiza indexación ni ranking por pasar tests locales. La disponibilidad externa, Search Console y despliegue no forman parte de esta fase.

## Implementación y evidencia local — 2026-12-09

La página de detalle reutiliza PROJECTS y las traducciones mediante componentes de servidor. `generateStaticParams` se ejecuta por cada locale del layout padre y genera once slugs: el manifiesto de producción confirma exactamente 33 fichas estáticas. Se conservan los IDs del grafo global; cada ficha añade breadcrumbs y la entidad del proyecto.

Los títulos de las tarjetas enlazan a la ficha mediante `detailUrl`, calculada en servidor. ProjectExplorer y su filtro no cambian. Header/footer reciben una base opcional para enlaces de sección; el selector de idioma recibe la ruta del proyecto. La portada conserva los valores por defecto. El enlace del footer «volver arriba» sigue siendo local y apunta al `#top` de la ficha.

### Gates, ejecutados secuencialmente

| Comando | Resultado |
|---|---|
| `npm run lint` | Salida 0 |
| `npm run typecheck` | Salida 0 |
| `npm run build` | Salida 0; 54 páginas estáticas en total, incluidas las 33 fichas |
| `npx playwright test tests/e2e/project-detail-seo.spec.ts tests/e2e/seo-indexability.spec.ts tests/e2e/seo-dual-audience.spec.ts` | Salida 0; 78 aprobadas, 0 fallidas (2,7 min) |
| `npm run test:e2e` | Salida 0; 328 aprobadas, 58 omitidas, 0 fallidas (10,9 min) |
| `npm run audit` | Salida 0; 0 vulnerabilidades en dependencias de producción según el script existente |
| `git diff --check` | Salida 0 |

Playwright utilizó Chrome instalado mediante `PW_CHROMIUM_PATH=C:\Program Files\Google\Chrome\Application\chrome.exe` y permisos de acceso a localhost fuera del sandbox. No se instaló ningún navegador ni dependencia del proyecto. Las 58 omisiones corresponden a condiciones por dispositivo y al trabajo separado `ENTERPRISE_VISUAL_EVIDENCE` de la suite existente.

### Trazabilidad de requisitos

| Requisito | Evidencia |
|---|---|
| PD-01 | HTTP 200 de las 33 rutas; HTTP 404 de slug/locale inválidos; 33 rutas en prerender-manifest |
| PD-02 | Contenido de casos con/sin imagen, production/staging/lab, bridge y repositorio privado; arrays de highlights y stack iguales a fuentes |
| PD-03 | Títulos, descripciones, canonical, todos los alternates y prioridad OG/Twitter comprobados en HTML y navegador |
| PD-04 | JSON-LD parseado: CreativeWork para laboratorio/client, SoftwareApplication para aplicaciones, autor e IDs correctos; breadcrumbs reales |
| PD-05 | Enlaces desde tarjetas en tres idiomas, retorno, CTA, enlaces de footer y navegación por teclado con cambio de idioma que conserva slug |
| PD-06 | Exactamente 36 entradas, alternates EN/DE/ES y x-default por recurso; sin lastmod |
| PD-07 | Escritorio 1440 px y móvil Pixel 7; sin overflow; teclado; paridad de claves de UI verificada |
| PD-08 | Suite completa cubre JobPilot y CV; comparación de Git confirma que datos, contratos, dependencias, ProjectExplorer y filtro no cambiaron |

Las pruebas se escribieron antes de implementar. El baseline dirigido produjo dos fallos esperados: ficha de HelpDesk AI con HTTP 404 y sitemap con 3 entradas frente a 36 esperadas. Tras implementar, todos los gates anteriores pasaron.

Una comparación estructural de los tres archivos de mensajes confirma que la única diferencia es la adición de `ui.projectDetail`; las demás claves y valores permanecen idénticos a HEAD. Revisión propia con las guías frontend-design y react-best-practices: contenido y traducciones en servidor, props serializables, navegación nativa, controles existentes y TypeScript estricto. No es una revisión independiente.

Capturas revisadas: HelpDesk AI EN en escritorio y M365 Lab DE en móvil, con movimiento reducido. La primera captura de escritorio se tomó antes de decodificarse la imagen; se confirmó la carga con `HTMLImageElement.decode()` y se repitió la captura correctamente. No hubo que modificar código. Las capturas y el diff completo se entregan como artefactos locales de la sesión.

### Skill reutilizable

Creada e instalada después de superar los gates: `C:/Users/Vidal/.codex/skills/nextjs-multilingual-seo/SKILL.md`, con metadatos de interfaz en `agents/openai.yaml`. Invocación: `$nextjs-multilingual-seo`.

Validación oficial `skill-creator/scripts/quick_validate.py`: salida 0, `Skill is valid!`, tanto en la copia preparada como en la instalada. PyYAML 6.0.4 se instaló únicamente en la carpeta de herramientas de esta sesión para ejecutar ese validador, sin modificar el entorno de dependencias del portfolio.

La skill cubre robots/noindex, canonical/hreflang, sitemap, JSON-LD y rutas dinámicas basadas en evidencia. No contiene dominios, ramas, conteos o slugs de este portfolio. Se revisó su contenido para distinguir auditoría de implementación y autorización local de publicación; la validación estructural no demuestra resultados SEO ni constituye una prueba independiente de comportamiento.

### Límites de la entrega

Sin commit, push, merge, Vercel Preview ni despliegue. No se han realizado operaciones de Search Console, comprobaciones de indexación/ranking ni una nueva auditoría externa de disponibilidad de los proyectos. La inspección visual cubre dos capturas y emulación de navegador, no dispositivos físicos ni una certificación de accesibilidad. La validación se refiere al build local.
