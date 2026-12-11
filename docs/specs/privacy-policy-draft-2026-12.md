# Política de privacidad — BORRADOR para revisión (no publicado)

Estado: **Implemented** como página `/privacy` con redacción general (sin región ni plazos concretos); este documento conserva los puntos **[confirmar]** para una versión más precisa. Base en español; las versiones DE/EN se generan tras tu aprobación. Los puntos marcados **[confirmar]** no se han podido verificar desde el código y los decides tú. No declara cumplimiento legal de la nDSG ni de otra norma.

## 1. Responsable
Vidal Reñao Lopelo, VIDAL ECOSYSTEM, Basel (Suiza). Contacto: vidalrenao.lab@outlook.com.

## 2. Qué datos se tratan y para qué
- **Visita al sitio (alojamiento).** El sitio se aloja en Vercel. Como cualquier servidor web, puede registrar datos técnicos de la petición (por ejemplo dirección IP, fecha y página solicitada) para operar y proteger el servicio. Región/servidor y plazo de conservación: **[confirmar en el panel de Vercel]**.
- **Estadísticas de visitas.** Vercel Web Analytics, sin cookies y sin perfiles personales, solo en la versión publicada. Finalidad: saber qué páginas se consultan. *(Verified en el código: el componente solo se carga con `VERCEL_ENV=production`.)*
- **Formulario de contacto.** Nombre, correo, asunto y mensaje se envían a Formspree para gestionar tu consulta. Finalidad: responderte. No incluyas información sensible. Plazo de conservación del buzón: **[confirmar]**.
- **Cookies.** Una cookie funcional de idioma (next-intl); sin cookies de seguimiento. *(Verified en navegador 2026-12-11: sin cookies ni almacenamiento accesibles por JavaScript, peticiones solo al propio dominio, y la preferencia de idioma se recuerda entre visitas, por lo que existe una cookie no legible por JS. Nombre exacto: Unknown.)*
- **Tipografías.** Se sirven desde el propio sitio, sin cargar fuentes de terceros. *(Verified en el código: fuente local.)*
- **Enlaces externos.** LinkedIn y GitHub tienen sus propias políticas.

## 3. Destinatarios y transferencias al extranjero
Vercel y Formspree son proveedores con presencia en EE. UU. Es posible que tus datos se traten fuera de Suiza. Garantías aplicables de cada proveedor: **[confirmar]**.

## 4. Tus derechos
Puedes pedir acceso, rectificación o supresión de tus datos escribiendo a la dirección de contacto.

## 5. Cambios
Esta política puede actualizarse; la fecha de la última versión figurará al final.

---
Pendiente para publicar: respuestas a los puntos **[confirmar]**, aprobación del texto, traducción DE/EN, página `/privacy` con enlace en el pie, tests E2E y PR.
