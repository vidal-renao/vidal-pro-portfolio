import type { CSSProperties, ReactNode } from "react";
import { projectGroupLabel } from "@/lib/cv/groupLabels";
import type { CvView } from "@/lib/cv/cvView";
import type { CvOptions } from "@/lib/cv/options";
import { CV_CSS } from "@/lib/cv/cvStyles";
import { resolveLayout } from "@/lib/cv/layout";
import { mainSections, sidebarSections, type CvSectionId } from "@/lib/cv/sections";
import { BORDER_PX, resolveBorderColor } from "@/lib/cv/photoStyle";
import { resolveTheme, themeCssVars, type CvTheme } from "@/lib/cv/themes";

type Block = (props: { v: CvView }) => ReactNode;

const Profile: Block = ({ v }) => (
  <section>
    <h2 className="cv-bar">{v.labels.profileTitle}</h2>
    <p className="cv-profile">{v.profile}</p>
  </section>
);

const Competencies: Block = ({ v }) => (
  <section>
    <h2 className="cv-bar">{v.labels.competenciesTitle}</h2>
    <ul className="cv-comp">
      {v.competencies.map((c) => (
        <li key={c}>{c}</li>
      ))}
    </ul>
  </section>
);

const Projects: Block = ({ v }) =>
  v.projectGroups.length === 0 ? null : (
    <section>
      <h2 className="cv-bar">{v.labels.projectsTitle}</h2>
      {v.projectGroups.map((g) => (
        <div key={g.id ?? "all"}>
          {g.id && <h3 className="cv-group">{projectGroupLabel(v.locale, g.id)}</h3>}
          {g.projects.map((p) => (
            <div key={p.slug} className="cv-project">
              <div className="cv-entry-head">
                <strong>{p.title}</strong>
                <span className="cv-period">
                  {p.status} · {p.host}
                </span>
              </div>
              {!v.compactProjects && <p className="cv-project-summary">{p.summary}</p>}
              <p className="cv-project-stack">{p.stack.join(" · ")}</p>
            </div>
          ))}
        </div>
      ))}
    </section>
  );

const Experience: Block = ({ v }) => (
  <section>
    <h2 className="cv-bar">{v.labels.experienceTitle}</h2>
    {v.roles.map((r) => (
      <div key={r.id} className="cv-entry">
        <div className="cv-entry-head">
          <strong>{r.title}</strong>
          <span className="cv-period">{r.period}</span>
        </div>
        <p className="cv-company">{[r.company, r.location].filter(Boolean).join(" · ")}</p>
        <ul>
          {r.highlights.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
      </div>
    ))}
    {v.otherRoles.length > 0 && (
      <div className="cv-entry cv-other">
        <strong className="cv-other-title">{v.labels.otherExperienceTitle}</strong>
        <ul>
          {v.otherRoles.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>
    )}
  </section>
);

const Knowledge: Block = ({ v }) => (
  <section>
    <h2 className="cv-bar">{v.labels.knowledgeTitle}</h2>
    <div className="cv-know">
      {v.knowledge.map((k) => (
        <div key={k.area} className="cv-know-row">
          <span className="cv-know-label">{k.area}</span>
          <span className="cv-know-detail">{k.detail}</span>
        </div>
      ))}
    </div>
  </section>
);

/** Education and certifications: side by side when adjacent, each alone otherwise. */
function Credentials({ v, parts }: { v: CvView; parts: ("education" | "certs")[] }) {
  const shown = parts.filter((p) => (p === "education" ? v.education.length > 0 : v.certs.length > 0));
  if (shown.length === 0) return null;
  return (
    <section className="cv-keep">
      <div className="cv-split">
        {shown.map((p) =>
          p === "education" ? (
            <div key={p}>
              <h2 className="cv-bar">{v.labels.educationTitle}</h2>
              {v.education.map((e) => (
                <div key={e.title} className="cv-cert">
                  <strong>{e.title}</strong>
                  <span>{e.detail}</span>
                </div>
              ))}
            </div>
          ) : (
            <div key={p}>
              <h2 className="cv-bar">{v.labels.certsTitle}</h2>
              {v.certs.map((c) => (
                <div key={c.id} className="cv-cert">
                  <strong>{c.title}</strong>
                  <span>{c.detail}</span>
                </div>
              ))}
            </div>
          ),
        )}
      </div>
    </section>
  );
}

const Languages: Block = ({ v }) => (
  <section className="cv-keep">
    <h2 className="cv-bar">{v.labels.languagesTitle}</h2>
    <div className="cv-langs">
      {v.languages.map((l) => (
        <div key={l.lang} className="cv-lang">
          <span className="cv-lang-name">{l.lang}</span>
          <span className="cv-lang-level">{l.level}</span>
        </div>
      ))}
    </div>
  </section>
);

const SECTION_BLOCKS: Record<Exclude<CvSectionId, "education" | "certs">, Block> = { profile: Profile, competencies: Competencies, projects: Projects, experience: Experience, knowledge: Knowledge, languages: Languages };

/** Renders the chosen sections in order; education and certs that follow each other share one row. */
function renderSections(ids: CvSectionId[], v: CvView): ReactNode[] {
  const out: ReactNode[] = [];
  for (let i = 0; i < ids.length; i++) {
    const id = ids[i];
    if (id === "education" || id === "certs") {
      const next = ids[i + 1];
      if (next === "education" || next === "certs") {
        out.push(<Credentials key="cred" v={v} parts={[id, next]} />);
        i++;
      } else out.push(<Credentials key={id} v={v} parts={[id]} />);
      continue;
    }
    const Section = SECTION_BLOCKS[id];
    out.push(<Section key={id} v={v} />);
  }
  return out;
}

function Heading({ v, withContact }: { v: CvView; withContact: boolean }) {
  return (
    <div className="cv-head-main">
      <h1>Vidal Reñao Lopelo</h1>
      <p className="cv-role">{v.role}</p>
      <p className="cv-spec">{v.specialties}</p>
      {withContact && <Contact v={v} />}
      <p className="cv-status">
        <span className="cv-avail">
          {v.labels.available} · {v.labels.seeking}
        </span>
        <span className="cv-commit">{v.labels.commitment}</span>
      </p>
    </div>
  );
}

function Contact({ v }: { v: CvView }) {
  return (
    <ul className="cv-contact">
      {v.contact.map((c) => (
        <li key={c}>{c}</li>
      ))}
    </ul>
  );
}

function Photo({ options, theme }: { options: CvOptions; theme: CvTheme }) {
  const px = BORDER_PX[options.border];
  const style: CSSProperties = px === 0
    ? {}
    : { border: `${px}px solid ${resolveBorderColor(options.borderColor, theme)}`, boxShadow: "0 2px 8px rgba(0,0,0,0.25)" };
  const className = ["cv-photo", `is-${options.shape}`, options.photoFocus === "center" ? "is-center" : "", options.photoTone === "mono" ? "is-mono" : ""].filter(Boolean).join(" ");
  return (
    <div className="cv-photo-wrap">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/Photo.jpg" alt="Vidal Reñao Lopelo" className={className} style={style} />
    </div>
  );
}

/** Single renderer for the PDF/print view and the live preview; the template only changes layout and colour. */
export function CvDocument({ view: v, options }: { view: CvView; options: CvOptions }) {
  const theme = resolveTheme(options.palette, options.accent);
  const layout = resolveLayout(options);
  const photo = options.photo ? <Photo options={options} theme={theme} /> : null;
  const footer = (
    <footer className="cv-foot">
      <span>{v.footerLine}</span>
      <span className="cv-foot-note">{v.labels.footerNote}</span>
    </footer>
  );

  let body: ReactNode;
  if (layout.template === "modern") {
    body = (
      <>
        <aside className="cv-aside">
          {photo}
          <Contact v={v} />
          {renderSections(sidebarSections(options.sections), v)}
        </aside>
        <div className="cv-main">
          <header className="cv-head">
            <Heading v={v} withContact={false} />
          </header>
          {renderSections(mainSections(options.sections, true), v)}
        </div>
        {footer}
      </>
    );
  } else {
    body = (
      <>
        <header className="cv-head">
          <Heading v={v} withContact />
          {photo}
        </header>
        {renderSections(mainSections(options.sections, false), v)}
        {footer}
      </>
    );
  }

  return (
    <>
      <div className={`cv cv-t-${layout.template}${layout.head === "side" ? "" : ` cv-h-${layout.head}`} cv-b-${layout.bars}${layout.compact ? " cv-compact" : ""}`} data-cv-variant={v.variant} data-cv-template={layout.template} data-cv-header={layout.head} data-cv-density={layout.compact ? "compact" : "normal"} style={{ ...cssVarStyle(themeCssVars(theme)) }}>
        {body}
      </div>
      <style>{CV_CSS}</style>
    </>
  );
}

/** "--a:#fff;--b:#000" → React style object; values come from themeCssVars (validated hex only). */
function cssVarStyle(vars: string): Record<string, string> {
  return Object.fromEntries(vars.split(";").map((pair) => pair.split(":") as [string, string]));
}
