/**
 * Stylesheet for the CV document. Colours come only from the --cv-* variables set by the theme;
 * the three templates differ by the `.cv-t-*` class. Sizes are in pt/mm so print and preview match.
 */
export const CV_CSS = `
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: "Segoe UI", Aptos, "Helvetica Neue", Arial, sans-serif; color: #1F2937; background: #EEF1F5; }
.cv { position: relative; width: 210mm; max-width: none; margin: 24px auto; background: #fff; font-size: 10pt; line-height: 1.35; }
.cv-preview body, body.cv-preview { background: #fff; }
body.cv-preview .cv { margin: 0 auto; }

/* ── shared blocks ── */
section { padding: 0 30px; margin-top: 10px; }
.cv-bar { background: var(--cv-accent); color: var(--cv-on); font-size: 9pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; padding: 3px 10px; border-radius: 3px; margin-bottom: 6px; }
.cv-comp { list-style: none; display: grid; grid-template-columns: 1fr 1fr; gap: 2px 24px; }
.cv-comp li { font-size: 9.5pt; line-height: 1.35; padding-left: 14px; position: relative; }
.cv-comp li::before { content: ""; position: absolute; left: 0; top: 6px; width: 6px; height: 6px; border-radius: 50%; background: var(--cv-mid); }
.cv-entry { margin-bottom: 8px; }
.cv-entry-head { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
.cv-entry-head strong { font-size: 10.5pt; color: var(--cv-dark); }
.cv-period { font-size: 9pt; color: #374151; white-space: nowrap; }
.cv-company { font-size: 9.5pt; color: var(--cv-ink); font-weight: 600; margin: 1px 0 3px; }
.cv-entry ul { padding-left: 16px; list-style: disc; }
.cv-entry li::marker { color: var(--cv-mid); }
.cv-entry li { font-size: 9.5pt; color: #374151; line-height: 1.35; }
.cv-project { margin-bottom: 7px; break-inside: avoid; }
.cv-project-summary { font-size: 9.5pt; color: #374151; }
.cv-project-stack { font-size: 8.5pt; color: var(--cv-ink); font-weight: 600; margin-top: 1px; }
.cv-group { font-size: 9pt; font-weight: 700; color: var(--cv-dark); margin: 4px 0 3px; break-after: avoid; }
.cv-other-title { display: block; font-size: 10.5pt; color: var(--cv-dark); margin-bottom: 3px; }
.cv-know { display: flex; flex-direction: column; gap: 3px; }
.cv-know-row { display: grid; grid-template-columns: 190px 1fr; gap: 12px; align-items: center; break-inside: avoid; }
.cv-know-label { font-size: 9pt; font-weight: 700; color: var(--cv-dark); background: var(--cv-tint); border-left: 3px solid var(--cv-mid); border-radius: 2px; padding: 2px 8px; }
.cv-know-detail { font-size: 9.5pt; color: #374151; }
.cv-split { display: grid; grid-template-columns: 1fr 1fr; gap: 0 24px; }
.cv-split .cv-cert { margin-bottom: 6px; }
.cv-cert { display: flex; flex-direction: column; break-inside: avoid; }
.cv-cert strong { color: #0F172A; }
.cv-cert span { font-size: 9pt; color: #4B5563; margin-top: 1px; }
.cv-langs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px 24px; }
.cv-lang { display: flex; justify-content: space-between; gap: 8px; border-bottom: 1px solid var(--cv-tint); padding: 3px 0; }
.cv-lang-name { font-weight: 700; color: var(--cv-dark); }
.cv-lang-level { font-size: 9pt; color: #374151; text-align: right; }
.cv-foot { margin-top: 14px; padding: 8px 32px 18px; border-top: 1px solid #D5DEE5; display: flex; flex-direction: column; align-items: center; gap: 2px; font-size: 8.5pt; color: #4B5563; text-align: center; }
.cv-foot-note { font-style: italic; }
.cv-contact { list-style: none; }
.cv-photo { flex: none; object-fit: cover; object-position: 50% 28%; }
.cv-photo.is-circle { width: 112px; height: 112px; border-radius: 50%; }
.cv-photo.is-rounded { width: 112px; height: 128px; border-radius: 8px; }
.cv-photo.is-square { width: 112px; height: 128px; border-radius: 2px; }
.cv-photo.is-center { object-position: 50% 50%; }
.cv-photo.is-mono { filter: grayscale(1); -webkit-print-color-adjust: exact; print-color-adjust: exact; }

/* ── Executive: coloured header band (the original look) ── */
.cv-h-band .cv-head { display: flex; justify-content: space-between; align-items: center; gap: 24px; background: var(--cv-accent); color: var(--cv-on); padding: 20px 30px 18px; border-bottom: 4px solid var(--cv-mid); }
.cv-head-main { min-width: 0; }
.cv-head h1 { font-size: 25pt; font-weight: 700; letter-spacing: -0.01em; line-height: 1.1; }
.cv-role { font-size: 12pt; font-weight: 600; margin-top: 6px; }
.cv-spec { font-size: 9.5pt; margin-top: 2px; opacity: 0.88; }
.cv-h-band .cv-contact { display: grid; grid-template-columns: repeat(3, auto); justify-content: start; gap: 2px 18px; margin-top: 10px; font-size: 9pt; }
.cv-h-band .cv-contact li { white-space: nowrap; }
.cv-status { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; margin-top: 8px; }
.cv-avail { display: inline-block; font-size: 9pt; font-weight: 600; border: 1px solid currentColor; border-radius: 999px; padding: 2px 10px; }
.cv-commit { font-size: 8.5pt; opacity: 0.88; }

/* ── Line and plain headers (ATS, classic, minimal): no decoration; photo sits outside the text flow ── */
.cv-h-line .cv-head, .cv-h-none .cv-head { padding: 22px 30px 8px; margin-right: 0; }
.cv-h-line .cv-head { border-bottom: 2px solid var(--cv-accent); }
.cv-h-line .cv-head h1, .cv-h-none .cv-head h1 { color: var(--cv-dark); }
.cv-h-line .cv-role, .cv-h-none .cv-role { color: var(--cv-ink); }
.cv-h-line .cv-spec, .cv-h-none .cv-spec { color: #374151; opacity: 1; }
.cv-h-line .cv-contact, .cv-h-none .cv-contact { display: flex; flex-wrap: wrap; gap: 2px 14px; margin-top: 8px; font-size: 9pt; color: #374151; }
.cv-h-line .cv-contact li:not(:last-child)::after, .cv-h-none .cv-contact li:not(:last-child)::after { content: "·"; margin-left: 14px; color: #9CA3AF; }
.cv-h-line .cv-status, .cv-h-none .cv-status { color: var(--cv-dark); }
.cv-h-line .cv-photo-wrap, .cv-h-none .cv-photo-wrap { position: absolute; top: 20px; right: 30px; }
.cv-h-line .cv-head-main, .cv-h-none .cv-head-main { padding-right: 130px; }
.cv-b-rule .cv-bar { background: none; color: var(--cv-dark); border-bottom: 1.5px solid var(--cv-accent); border-radius: 0; padding: 2px 0; }

/* ── Modern: tinted sidebar on the left, main column on the right ── */
.cv-t-modern { display: grid; grid-template-columns: 64mm 1fr; min-height: 297mm; }
.cv-t-modern .cv-aside { background: var(--cv-accent); color: var(--cv-on); padding: 22px 16px; }
.cv-t-modern .cv-main { min-width: 0; }
.cv-t-modern .cv-aside section, .cv-t-modern .cv-main section { padding: 0; margin-top: 12px; }
.cv-t-modern .cv-main { padding: 22px 26px 12px 22px; }
.cv-t-modern .cv-aside .cv-bar { background: none; color: var(--cv-on); padding: 0 0 2px; border-bottom: 1px solid currentColor; border-radius: 0; opacity: 0.95; }
.cv-t-modern .cv-main .cv-bar { background: none; color: var(--cv-dark); padding: 0 0 2px; border-bottom: 2px solid var(--cv-accent); border-radius: 0; }
.cv-t-modern .cv-photo-wrap { display: flex; justify-content: center; margin-bottom: 12px; }
.cv-t-modern .cv-contact { font-size: 8.5pt; display: flex; flex-direction: column; gap: 3px; overflow-wrap: anywhere; }
.cv-t-modern .cv-main .cv-head h1 { color: var(--cv-dark); font-size: 22pt; }
.cv-t-modern .cv-main .cv-role { color: var(--cv-ink); }
.cv-t-modern .cv-main .cv-spec { color: #374151; opacity: 1; }
.cv-t-modern .cv-main .cv-status { color: var(--cv-dark); }
.cv-t-modern .cv-aside .cv-comp { grid-template-columns: 1fr; }
.cv-t-modern .cv-aside .cv-comp li::before { background: var(--cv-on); }
.cv-t-modern .cv-aside .cv-know-row { grid-template-columns: 1fr; gap: 1px; }
.cv-t-modern .cv-aside .cv-know-label { background: none; color: var(--cv-on); border-left: 0; padding: 0; }
.cv-t-modern .cv-aside .cv-know-detail, .cv-t-modern .cv-aside .cv-cert span, .cv-t-modern .cv-aside .cv-lang-level { color: var(--cv-on); opacity: 0.9; }
.cv-t-modern .cv-aside .cv-cert strong, .cv-t-modern .cv-aside .cv-lang-name { color: var(--cv-on); }
.cv-t-modern .cv-aside .cv-langs { grid-template-columns: 1fr; gap: 2px; }
.cv-t-modern .cv-aside .cv-lang { border-bottom-color: rgba(255,255,255,0.3); }
.cv-t-modern .cv-aside .cv-split { grid-template-columns: 1fr; }
.cv-t-modern .cv-foot { grid-column: 1 / -1; margin-top: 0; }

/* ── compact density (kept apart from PageFit's cv-tight so the choice is not undone) ── */
.cv.cv-compact { font-size: 9.5pt; line-height: 1.3; }
.cv.cv-compact section { margin-top: 7px; }
.cv.cv-compact .cv-entry { margin-bottom: 5px; }
.cv.cv-compact.cv-t-modern .cv-aside section, .cv.cv-compact.cv-t-modern .cv-main section { margin-top: 8px; }

/* ── fit to two pages: PageFit adds these when the content runs over ── */
.cv.cv-tight { font-size: 9.5pt; line-height: 1.3; }
.cv.cv-tight section { margin-top: 7px; }
.cv.cv-tight .cv-entry { margin-bottom: 5px; }
.cv.cv-tighter { font-size: 9pt; line-height: 1.25; }
.cv.cv-tighter section { margin-top: 5px; }
.cv.cv-tighter .cv-entry { margin-bottom: 4px; }
.cv.cv-tighter .cv-entry li, .cv.cv-tighter .cv-comp li, .cv.cv-tighter .cv-know-detail, .cv.cv-tighter .cv-project-summary { font-size: 9pt; }

@media print {
  html, body { background: #fff !important; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
  .cv { margin: 0; max-width: none; }
  .cv-bar { break-after: avoid; }
  .cv-entry-head, .cv-company { break-after: avoid; }
  .cv-entry li, .cv-other, .cv-keep { break-inside: avoid; }
  @page { margin: 9mm 0; size: A4; }
  @page :first { margin-top: 0; }
}
`;
