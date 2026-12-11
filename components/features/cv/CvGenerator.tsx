"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { EMAIL_ADDRESSES } from "@/lib/cv/emailVariants";
import { CV_BORDER_COLOR_NAMES, CV_DENSITIES, CV_HEADERS, CV_LOCALES, CV_PALETTES, CV_PHOTO_BORDERS, CV_PHOTO_FOCUS, CV_PHOTO_SHAPES, CV_PHOTO_TONES, CV_PROFILES, CV_TEMPLATES, parseCvOptions, type CvOptions } from "@/lib/cv/options";
import { CV_SECTIONS, insertSection, isDefaultSections, isLastContent, mainSections, moveSection, type CvSectionId } from "@/lib/cv/sections";
import { contrastRatio, resolveTheme } from "@/lib/cv/themes";

type Copy = Record<string, string>;
const COPY: Record<string, Copy> = {
  en: { title: "CV generator", intro: "Choose profile, design, colour and language. The preview updates as you change it; the PDF opens the print view; Word keeps the same design.", profile: "Profile", template: "Template", palette: "Colour", custom: "Custom colour", photo: "Photo", photoOn: "Show photo", shape: "Photo shape", lang: "Language", email: "Contact email", pdf: "Open PDF", word: "Download Word", pages: "pages", fits: "Fits the 2-page target", over: "Over 2 pages", lowContrast: "Low contrast: the text colour was adjusted automatically.", preview: "Preview",
    fullstack: "Fullstack & AI", systems: "IT systems", general: "General", ats: "ATS (one column)", classic: "Classic (line header)", minimal: "Minimal (no header)", header: "Header", hdrauto: "Template default", hdrband: "Band", hdrline: "Line", hdrnone: "No header", density: "Density", normal: "Normal", compact: "Compact", modern: "Modern (sidebar)", executive: "Executive (header band)", circle: "Circle", rounded: "Rounded", square: "Square", border: "Border", none: "None", thin: "Thin", medium: "Medium", borderColor: "Border colour", accent: "Accent", white: "White", dark: "Dark", customBorder: "Custom border colour", tone: "Tone", color: "Colour", mono: "Black & white", focus: "Framing", top: "Top", center: "Centre", sections: "Sections", sectionsHint: "Tick what to show and use the arrows to set the order.", sectionsModern: "In the sidebar template the order applies to the main column; sidebar sections can only be switched on or off.", up: "Move up", down: "Move down", reset: "Reset all options", remembered: "Your choices are remembered in this browser.", profileS: "Profile", competencies: "Competencies", projects: "Projects", experience: "Experience", knowledge: "Knowledge", education: "Education", certs: "Certifications", languages: "Languages", lastContent: "At least profile or experience must stay." },
  de: { title: "Lebenslauf-Generator", intro: "Profil, Design, Farbe und Sprache wählen. Die Vorschau aktualisiert sich sofort; das PDF öffnet die Druckansicht.", profile: "Profil", template: "Vorlage", palette: "Farbe", custom: "Eigene Farbe", photo: "Foto", photoOn: "Foto anzeigen", shape: "Fotoform", lang: "Sprache", email: "Kontakt-E-Mail", pdf: "PDF öffnen", word: "Word herunterladen", pages: "Seiten", fits: "Im 2-Seiten-Ziel", over: "Mehr als 2 Seiten", lowContrast: "Schwacher Kontrast: Die Textfarbe wurde automatisch angepasst.", preview: "Vorschau",
    fullstack: "Fullstack & KI", systems: "IT-Systeme", general: "Allgemein", ats: "ATS (einspaltig)", classic: "Klassisch (Linienkopf)", minimal: "Minimal (ohne Kopf)", header: "Kopfzeile", hdrauto: "Standard der Vorlage", hdrband: "Band", hdrline: "Linie", hdrnone: "Keine Kopfzeile", density: "Dichte", normal: "Normal", compact: "Kompakt", modern: "Modern (Seitenleiste)", executive: "Executive (Kopfband)", circle: "Kreis", rounded: "Abgerundet", square: "Quadrat", border: "Rahmen", none: "Ohne", thin: "Dünn", medium: "Mittel", borderColor: "Rahmenfarbe", accent: "Akzent", white: "Weiss", dark: "Dunkel", customBorder: "Eigene Rahmenfarbe", tone: "Farbton", color: "Farbe", mono: "Schwarzweiss", focus: "Ausschnitt", top: "Oben", center: "Mitte", sections: "Abschnitte", sectionsHint: "Anzeigen per Häkchen, Reihenfolge mit den Pfeilen.", sectionsModern: "In der Seitenleisten-Vorlage gilt die Reihenfolge für die Hauptspalte; Seitenleisten-Abschnitte lassen sich nur ein- oder ausblenden.", up: "Nach oben", down: "Nach unten", reset: "Alle Optionen zurücksetzen", remembered: "Ihre Auswahl wird in diesem Browser gespeichert.", profileS: "Profil", competencies: "Kompetenzen", projects: "Projekte", experience: "Berufserfahrung", knowledge: "Kenntnisse", education: "Ausbildung", certs: "Zertifizierungen", languages: "Sprachen", lastContent: "Profil oder Berufserfahrung muss mindestens bleiben." },
  es: { title: "Generador de CV", intro: "Elige perfil, diseño, color e idioma. La vista previa se actualiza al instante; el PDF abre la vista de impresión.", profile: "Perfil", template: "Plantilla", palette: "Color", custom: "Color personalizado", photo: "Foto", photoOn: "Mostrar foto", shape: "Forma de la foto", lang: "Idioma", email: "Correo de contacto", pdf: "Abrir PDF", word: "Descargar Word", pages: "páginas", fits: "Cumple el objetivo de 2 páginas", over: "Más de 2 páginas", lowContrast: "Contraste bajo: el color del texto se ajustó automáticamente.", preview: "Vista previa",
    fullstack: "Fullstack e IA", systems: "Sistemas IT", general: "General", ats: "ATS (una columna)", classic: "Clásica (cabecera con línea)", minimal: "Mínima (sin cabecera)", header: "Cabecera", hdrauto: "La de la plantilla", hdrband: "Banda", hdrline: "Línea", hdrnone: "Sin cabecera", density: "Densidad", normal: "Normal", compact: "Compacta", modern: "Moderna (barra lateral)", executive: "Ejecutiva (banda superior)", circle: "Círculo", rounded: "Redondeada", square: "Cuadrada", border: "Borde", none: "Sin borde", thin: "Fino", medium: "Medio", borderColor: "Color del borde", accent: "Acento", white: "Blanco", dark: "Oscuro", customBorder: "Color de borde propio", tone: "Tono", color: "Color", mono: "Blanco y negro", focus: "Encuadre", top: "Arriba", center: "Centro", sections: "Secciones", sectionsHint: "Marca lo que quieres mostrar y usa las flechas para el orden.", sectionsModern: "En la plantilla con barra lateral el orden afecta a la columna principal; las secciones de la barra solo se activan o desactivan.", up: "Subir", down: "Bajar", reset: "Restablecer todas las opciones", remembered: "Tus elecciones se recuerdan en este navegador.", profileS: "Perfil", competencies: "Competencias", projects: "Proyectos", experience: "Experiencia", knowledge: "Conocimientos", education: "Formación", certs: "Certificaciones", languages: "Idiomas", lastContent: "Debe quedar al menos el perfil o la experiencia." },
};
const LANG_NAMES = { de: "Deutsch", en: "English", es: "Español" } as const;
const STORE_KEY = "vidal-cv-options-v1";
const URL_KEYS = ["variant", "template", "header", "density", "palette", "accent", "photo", "shape", "border", "borderColor", "photoTone", "photoFocus", "sections", "email"];
const PAGE_PX = 210 * (96 / 25.4);

function toQuery(o: CvOptions): string {
  const q = new URLSearchParams({ variant: o.variant, template: o.template, header: o.header, density: o.density, palette: o.palette, photo: o.photo ? "1" : "0", shape: o.shape, border: o.border, borderColor: o.borderColor, photoTone: o.photoTone, photoFocus: o.photoFocus, email: o.email });
  if (o.accent) q.set("accent", o.accent);
  if (!isDefaultSections(o.sections)) q.set("sections", o.sections.join(","));
  return q.toString();
}

export function CvGenerator({ locale, initial }: { locale: string; initial: CvOptions }) {
  const t = COPY[locale] ?? COPY.en;
  const [o, setO] = useState<CvOptions>(initial);
  const [pages, setPages] = useState<number | null>(null);
  const [height, setHeight] = useState(1123);
  const [scale, setScale] = useState(1);
  const [ready, setReady] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const set = <K extends keyof CvOptions>(key: K, value: CvOptions[K]) => setO((prev) => ({ ...prev, [key]: value }));
  const query = useMemo(() => toQuery(o), [o]);
  const theme = useMemo(() => resolveTheme(o.palette, o.accent), [o.palette, o.accent]);
  const adjusted = o.accent !== undefined && contrastRatio(o.accent, "#ffffff") < 4.5;

  // Restore the last choices of this browser only when the URL carries none (the URL always wins).
  useEffect(() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      if (!URL_KEYS.some((k) => sp.has(k))) {
        const saved = window.localStorage.getItem(STORE_KEY);
        // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore after hydration; reading storage during render would mismatch the server HTML
        if (saved) setO((prev) => ({ ...parseCvOptions(Object.fromEntries(new URLSearchParams(saved)), prev.lang), lang: prev.lang }));
      }
    } catch {
      /* storage blocked: the URL still works */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORE_KEY, query);
    } catch {
      /* storage blocked */
    }
  }, [query, ready]);

  useEffect(() => {
    window.history.replaceState(null, "", `?${query}&lang=${o.lang}`);
  }, [query, o.lang]);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.data?.type !== "cv-pages") return;
      setPages(Number(e.data.pages));
      setHeight(Number(e.data.height) || 1123);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(Math.min(1, el.clientWidth / PAGE_PX)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const chip = (active: boolean) => `min-h-11 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${active ? "border-sys/60 bg-sys/15 text-sys-soft" : "border-line-strong text-muted hover:border-white/40 hover:bg-white/[0.05] hover:text-ink"}`;
  const row = "flex flex-wrap items-center gap-2";
  const label = "w-full text-sm text-dim sm:w-auto sm:min-w-32";
  const modernSide = o.template === "modern" && o.header !== "none";
  const sectionRows: CvSectionId[] = [...o.sections, ...CV_SECTIONS.filter((s) => !o.sections.includes(s))];
  const peers = mainSections(o.sections, modernSide);
  const sectionName = (id: CvSectionId) => t[id === "profile" ? "profileS" : id];
  const toggleSection = (id: CvSectionId) => {
    if (o.sections.includes(id)) {
      if (!isLastContent(o.sections, id)) set("sections", o.sections.filter((s) => s !== id));
    } else set("sections", insertSection(o.sections, id));
  };
  const reset = () => {
    try {
      window.localStorage.removeItem(STORE_KEY);
    } catch {
      /* storage blocked */
    }
    setO((prev) => ({ ...parseCvOptions({}, prev.lang), lang: prev.lang }));
  };
  const previewSrc = `/${o.lang}/print?${query}&preview=1`;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
      <div className="flex flex-col gap-4 rounded-3xl border border-line-strong bg-raised p-5">
        <div role="group" aria-label={t.profile} className={row}>
          <span className={label}>{t.profile}</span>
          {CV_PROFILES.map((v) => <button key={v} type="button" aria-pressed={o.variant === v} onClick={() => set("variant", v)} className={chip(o.variant === v)}>{t[v]}</button>)}
        </div>
        <div role="group" aria-label={t.template} className={row}>
          <span className={label}>{t.template}</span>
          {CV_TEMPLATES.map((v) => <button key={v} type="button" aria-pressed={o.template === v} onClick={() => set("template", v)} className={chip(o.template === v)}>{t[v]}</button>)}
        </div>
        <div role="group" aria-label={t.header} data-cv-header-controls className={row}>
          <span className={label}>{t.header}</span>
          {CV_HEADERS.filter((h) => o.template !== "modern" || h === "auto" || h === "none").map((h) => <button key={h} type="button" aria-pressed={o.header === h} onClick={() => set("header", h)} className={chip(o.header === h)}>{t[`hdr${h}`]}</button>)}
        </div>
        <div role="group" aria-label={t.density} className={row}>
          <span className={label}>{t.density}</span>
          {CV_DENSITIES.map((d) => <button key={d} type="button" aria-pressed={o.density === d} onClick={() => set("density", d)} className={chip(o.density === d)}>{t[d]}</button>)}
        </div>
        <div role="group" aria-label={t.sections} data-cv-sections className="flex flex-col gap-2 rounded-2xl border border-line p-3">
          <span className="text-sm text-dim">{t.sections}</span>
          <p className="text-xs text-dim">{t.sectionsHint}</p>
          {modernSide && <p className="text-xs text-dim">{t.sectionsModern}</p>}
          <ul className="flex flex-col gap-1">
            {sectionRows.map((id) => {
              const on = o.sections.includes(id);
              const locked = on && isLastContent(o.sections, id);
              const orderable = on && peers.includes(id);
              const pos = peers.indexOf(id);
              return (
                <li key={id} data-cv-section={id} data-on={on} className="flex items-center gap-2">
                  <button type="button" aria-pressed={on} aria-disabled={locked} title={locked ? t.lastContent : undefined} onClick={() => toggleSection(id)} className={`${chip(on)} flex-1 text-left ${locked ? "opacity-70" : ""}`}>{sectionName(id)}</button>
                  <button type="button" data-cv-up aria-label={`${t.up}: ${sectionName(id)}`} disabled={!orderable || pos === 0} onClick={() => set("sections", moveSection(o.sections, id, -1, modernSide))} className="min-h-11 min-w-11 rounded-lg border border-line-strong text-sm text-muted transition-colors enabled:hover:bg-white/[0.05] disabled:opacity-30">↑</button>
                  <button type="button" data-cv-down aria-label={`${t.down}: ${sectionName(id)}`} disabled={!orderable || pos === peers.length - 1} onClick={() => set("sections", moveSection(o.sections, id, 1, modernSide))} className="min-h-11 min-w-11 rounded-lg border border-line-strong text-sm text-muted transition-colors enabled:hover:bg-white/[0.05] disabled:opacity-30">↓</button>
                </li>
              );
            })}
          </ul>
        </div>
        <div role="group" aria-label={t.palette} className={row}>
          <span className={label}>{t.palette}</span>
          {CV_PALETTES.map((p) => (
            <button key={p} type="button" aria-label={p} aria-pressed={o.palette === p && !o.accent} title={p} onClick={() => setO((prev) => ({ ...prev, palette: p, accent: undefined }))}
              className={`h-9 w-9 rounded-full border-2 ${o.palette === p && !o.accent ? "border-white" : "border-transparent"}`} style={{ background: resolveTheme(p, undefined).accent }} />
          ))}
        </div>
        <div className={row}>
          <label htmlFor="cv-accent" className={label}>{t.custom}</label>
          <input id="cv-accent" type="color" value={o.accent ?? theme.accent} onChange={(e) => set("accent", e.target.value)} className="h-10 w-14 cursor-pointer rounded border border-line-strong bg-transparent" />
          <span className="text-sm text-muted">{o.accent ?? theme.accent}</span>
          {adjusted && <p className="w-full text-xs text-dim">{t.lowContrast}</p>}
        </div>
        <div className={row}>
          <span className={label}>{t.photo}</span>
          <button type="button" aria-pressed={o.photo} onClick={() => set("photo", !o.photo)} className={chip(o.photo)}>{t.photoOn}</button>
        </div>
        {o.photo && (
          <div data-cv-photo-controls className="flex flex-col gap-3 rounded-2xl border border-line p-3">
            <div role="group" aria-label={t.shape} className={row}>
              <span className={label}>{t.shape}</span>
              {CV_PHOTO_SHAPES.map((s) => <button key={s} type="button" aria-pressed={o.shape === s} onClick={() => set("shape", s)} className={chip(o.shape === s)}>{t[s]}</button>)}
            </div>
            <div role="group" aria-label={t.border} className={row}>
              <span className={label}>{t.border}</span>
              {CV_PHOTO_BORDERS.map((s) => <button key={s} type="button" aria-pressed={o.border === s} onClick={() => set("border", s)} className={chip(o.border === s)}>{t[s]}</button>)}
            </div>
            {o.border !== "none" && (
              <div role="group" aria-label={t.borderColor} className={row}>
                <span className={label}>{t.borderColor}</span>
                {CV_BORDER_COLOR_NAMES.map((s) => <button key={s} type="button" aria-pressed={o.borderColor === s} onClick={() => set("borderColor", s)} className={chip(o.borderColor === s)}>{t[s]}</button>)}
                <input aria-label={t.customBorder} type="color" value={o.borderColor.startsWith("#") ? o.borderColor : "#134e66"} onChange={(e) => set("borderColor", e.target.value as CvOptions["borderColor"])} className="h-10 w-14 cursor-pointer rounded border border-line-strong bg-transparent" />
              </div>
            )}
            <div role="group" aria-label={t.tone} className={row}>
              <span className={label}>{t.tone}</span>
              {CV_PHOTO_TONES.map((s) => <button key={s} type="button" aria-pressed={o.photoTone === s} onClick={() => set("photoTone", s)} className={chip(o.photoTone === s)}>{t[s]}</button>)}
            </div>
            <div role="group" aria-label={t.focus} className={row}>
              <span className={label}>{t.focus}</span>
              {CV_PHOTO_FOCUS.map((s) => <button key={s} type="button" aria-pressed={o.photoFocus === s} onClick={() => set("photoFocus", s)} className={chip(o.photoFocus === s)}>{t[s]}</button>)}
            </div>
          </div>
        )}
        <div role="group" aria-label={t.lang} data-cv-lang className="flex items-center gap-1">
          <span className="mr-1 text-xs text-dim">{t.lang}</span>
          {CV_LOCALES.map((l) => <button key={l} type="button" lang={l} title={LANG_NAMES[l]} aria-label={LANG_NAMES[l]} aria-pressed={o.lang === l} onClick={() => set("lang", l)} className={`min-h-11 min-w-11 rounded-lg border px-2 text-xs font-semibold uppercase tracking-wide transition-colors ${o.lang === l ? "border-sys/60 bg-sys/15 text-sys-soft" : "border-line-strong text-muted hover:border-white/40 hover:bg-white/[0.05] hover:text-ink"}`}>{l}</button>)}
        </div>
        <div role="group" aria-label={t.email} className={row}>
          <span className={label}>{t.email}</span>
          {(Object.keys(EMAIL_ADDRESSES) as CvOptions["email"][]).map((e) => <button key={e} type="button" aria-pressed={o.email === e} onClick={() => set("email", e)} className={chip(o.email === e)}>{EMAIL_ADDRESSES[e]}</button>)}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <a href={`/${o.lang}/print?${query}&print=1`} target="_blank" rel="noopener noreferrer" className="file-link flex min-h-11 items-center justify-center rounded-lg border border-line bg-white/[0.04] text-sm font-semibold text-ink">{t.pdf}</a>
          <a href={`/api/download?format=word&locale=${o.lang}&${query}`} className="file-link flex min-h-11 items-center justify-center rounded-lg border border-line bg-white/[0.04] text-sm font-semibold text-ink">{t.word}</a>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" data-cv-reset onClick={reset} className="min-h-11 rounded-lg border border-line-strong px-4 text-sm font-semibold text-muted transition-colors hover:bg-white/[0.05] hover:text-ink">{t.reset}</button>
          <span className="text-xs text-dim">{t.remembered}</span>
        </div>
        <p className="text-sm text-muted" aria-live="polite">{pages === null ? "…" : `${pages} ${t.pages} · ${pages <= 2 ? t.fits : t.over}`}</p>
      </div>
      <div ref={box} className="min-w-0" aria-label={t.preview}>
        <div style={{ height: height * scale }} className="overflow-hidden rounded-xl border border-line-strong bg-white">
          <iframe title={t.preview} src={previewSrc} style={{ width: PAGE_PX, height, transform: `scale(${scale})`, transformOrigin: "top left", border: 0 }} />
        </div>
      </div>
    </div>
  );
}
