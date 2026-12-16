# QA — QR del portfolio (rama `feat/portfolio-qr-2026-12`)

Entorno: clon en la nube, Node 22, build de producción local (`npm run build` + `npm run start`), Chrome del sistema.

| Comprobación | Resultado |
|---|---|
| `npm run typecheck` | Verified: sin errores |
| `npm run lint` | Verified: sin errores |
| `npm run test:unit` | Verified: 65/65 (13 nuevos: `qr`, `first-visit`, `public-languages`; escritos antes del código y fallando) |
| `npm run build` | Verified: compila y genera las 60 páginas |
| E2E nuevo `portfolio-qr.spec.ts` | Verified: 24/24 (escritorio y móvil; EN/DE/ES) |
| Decodificación del PNG descargado (1036 px) y del SVG a 1024 px con OpenCV `QRCodeDetector` | Verified: `https://vidal-pro-portfolio.vercel.app` |
| `npm run audit` (producción, nivel alto) | Verified: 0 vulnerabilidades |
| E2E completo (regresión, 596 pruebas) | Verified: 536 pasan, 58 omitidas (las de proyecto no aplicable); 2 fallos por límite de peticiones (429) al repetir la batería en el mismo servidor; `contact-release-gate` pasa 22/22 con servidor limpio |
| PageSpeed tras el despliegue | Pending |
| Escaneo con un teléfono real | Pending (lo hace el propietario) |
