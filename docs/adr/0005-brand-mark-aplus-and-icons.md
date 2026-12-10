# ADR-0005 — Marca VE «A+» e iconos PNG

- **Estado:** Implementado · Verificado con `portfolio-v3-brand-mark.spec.ts` · **Fecha:** 2026-12-10

## Contexto
La marca anterior tenía un saliente en la barra 1, espolones en la barra 2, un pie en la barra 3, una punta suelta (V a 85 frente a barra a 80) e inclinaciones de 0,59–0,71. Los PNG de favicon/apple-touch/icon-192 eran el retrato del propietario.

## Decisión
- Refinar la marca existente (no rediseño): propuesta **A+** (uniones limpias, brazos más largos), elegida por el propietario. Geometría en `components/ui/BrandMark.tsx` y `public/icons/ve-mark.svg` (mismas 4 rutas).
- Sustituir los tres PNG por la marca sobre tesela `#080E1C` (opción elegida por el propietario).
- Invariantes testeados: pendiente 0,64, barras 1–2 enrasadas con el montante, sin pie ni punta suelta, componente == SVG, PNG sin píxeles transparentes en la esquina.

## Pendiente
- Banners de `brand/banners/*` conservan la marca antigua hasta regenerarlos (Pending).
- Las fuentes de propuesta están en `brand/mark-proposal/`.
