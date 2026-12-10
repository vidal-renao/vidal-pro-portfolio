# ADR-0002 — `ItemList` JSON-LD en la home

- **Estado:** Implementado · Verificado con `portfolio-v3-itemlist.spec.ts` · **Fecha:** 2026-12-10

## Decisión
La home emite un `ItemList` con un `ListItem` por proyecto (`position`, `url` a `/{locale}/projects/{slug}`, `name` traducido). Función pura `lib/seo/projectsItemList.ts`; el bloque se serializa con escape de `<`.

## Consecuencias
- La home tiene 2 scripts JSON-LD (grafo Person/ProfilePage del layout + ItemList). `seo-indexability.spec.ts` se actualizó a `toHaveCount(2)`.
- Las páginas de detalle **no** emiten ItemList (test explícito).
- No se afirma ningún resultado enriquecido en buscadores. Efecto en buscadores: **Unknown**.
