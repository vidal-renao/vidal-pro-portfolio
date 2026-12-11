import { test, expect } from "@playwright/test";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { inflateRawSync } from "node:zlib";
import { buildCvDocxFromView } from "../../lib/cv/buildCvDocx";
import { cvContactLines } from "../../lib/cv/cvData";
import type { CvView } from "../../lib/cv/cvView";
import { CV_PROFILES, CV_TEMPLATES, parseCvOptions } from "../../lib/cv/options";
import { selectCerts, selectCompetencies, selectGeneralCompetencies, selectGeneralKnowledge, selectKnowledge, selectRoles, otherRoleLine, type CvCert, type CvKnowledge, type CvRole } from "../../lib/cv/profileContent";

const msg = JSON.parse(readFileSync(join(__dirname, "../../messages/en.json"), "utf8"));

/** Minimal view built from the English messages with the same selectors the app uses. */
function view(variant: (typeof CV_PROFILES)[number]): CvView {
  const general = variant === "general";
  const src = variant === "systems" ? msg.cvSystems : msg.cv;
  const { full, other } = selectRoles(msg.experience.roles as CvRole[], variant);
  return {
    variant,
    locale: "en",
    role: general ? msg.cvGeneral.role : variant === "systems" ? msg.cvSystems.role : msg.cv.cvRole,
    specialties: general ? msg.cvGeneral.specialties : variant === "systems" ? msg.cvSystems.specialties : msg.cv.cvSpecialties,
    profile: general ? msg.cvGeneral.profile : variant === "systems" ? msg.cvSystems.profile : msg.cv.cvProfile,
    contact: cvContactLines({ locale: "en", email: "vidalrenao.lab@outlook.com", residency: msg.cvSystems.residency }),
    competencies: general ? selectGeneralCompetencies(msg.cv.competencies, msg.cvSystems.competencies) : selectCompetencies(src.competencies, variant),
    knowledge: general ? selectGeneralKnowledge(msg.cv.knowledge as CvKnowledge[], msg.cvSystems.knowledge as CvKnowledge[]) : selectKnowledge(src.knowledge as CvKnowledge[], variant),
    education: msg.cvSystems.education,
    certs: selectCerts(msg.cv.certs as CvCert[], variant),
    languages: msg.cv.languages,
    roles: full,
    otherRoles: other.map(otherRoleLine),
    projectGroups: general
      ? [{ id: "systems", projects: [{ slug: "m365-lab", title: "M365 Lab", summary: "s", status: "Lab", stack: ["Entra ID"], host: "github.com" }] }, { id: "ai", projects: [{ slug: "flowpilot-ai", title: "FlowPilot AI", summary: "s", status: "Staging", stack: ["Next.js"], host: "x.app" }] }]
      : [],
    compactProjects: general,
    footerLine: `${msg.cvSystems.nationality} · ${msg.cvSystems.license}`,
    labels: {
      available: msg.cv.available, seeking: msg.cv.seeking, commitment: msg.cv.commitment, profileTitle: msg.cv.profileTitle, competenciesTitle: msg.cv.competenciesTitle,
      projectsTitle: msg.cv.projectsTitle, experienceTitle: msg.cv.experienceTitle, otherExperienceTitle: msg.cv.otherExperienceTitle, knowledgeTitle: msg.cv.knowledgeTitle,
      educationTitle: msg.cvSystems.educationTitle, certsTitle: msg.cv.certsTitle, languagesTitle: msg.cv.languagesTitle, footerNote: msg.cv.footerNote,
    },
  };
}

/** Reads one entry of a zip (no extra dependency): walks the central directory and inflates it. */
function zipEntry(buf: Buffer, name: string): string {
  const end = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  let p = buf.readUInt32LE(end + 16);
  for (let i = buf.readUInt16LE(end + 10); i > 0; i--) {
    const method = buf.readUInt16LE(p + 10);
    const size = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28);
    const extra = buf.readUInt16LE(p + 30);
    const comment = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    if (buf.toString("utf8", p + 46, p + 46 + nameLen) === name) {
      const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
      const data = buf.subarray(start, start + size);
      return (method === 0 ? data : inflateRawSync(data)).toString("utf8");
    }
    p += 46 + nameLen + extra + comment;
  }
  throw new Error(`${name} not found in docx`);
}

const outDir = join(tmpdir(), "vidal-cv-docx");
mkdirSync(outDir, { recursive: true });

for (const variant of CV_PROFILES) {
  for (const template of CV_TEMPLATES) {
    test(`word ${variant} / ${template}: valid file with the same facts as the PDF`, async () => {
      const options = parseCvOptions({ variant, template, palette: "navy" }, "en");
      const v = view(variant);
      const buf = await buildCvDocxFromView(v, options);
      writeFileSync(join(outDir, `cv-${variant}-${template}.docx`), buf);
      const xml = zipEntry(buf, "word/document.xml");
      for (const line of v.contact) expect(xml).toContain(line.replace(/&/g, "&amp;"));
      expect(xml).toContain("Vidal Reñao Lopelo");
      expect(xml).toContain(v.footerLine.replace(/&/g, "&amp;"));
      for (const c of v.competencies.slice(0, 2)) expect(xml).toContain(c.replace(/&/g, "&amp;"));
      expect(xml).toContain("1B3A6B");
      if (template === "modern") expect(xml).toContain('w:fill="1B3A6B"');
    });
  }
}

for (const template of CV_TEMPLATES) {
  test(`word ${template}: sections follow the chosen order and hidden ones are absent`, async () => {
    const v = view("fullstack");
    const esc = (s: string) => s.toUpperCase().replace(/&/g, "&amp;");
    const options = parseCvOptions({ template, sections: "experience,profile,languages" }, "en");
    const xml = zipEntry(await buildCvDocxFromView(v, options), "word/document.xml");
    const pos = (s: string) => xml.indexOf(esc(s));
    expect(pos(v.labels.experienceTitle)).toBeGreaterThan(-1);
    expect(pos(v.labels.profileTitle)).toBeGreaterThan(-1);
    expect(pos(v.labels.languagesTitle)).toBeGreaterThan(-1);
    for (const hidden of [v.labels.competenciesTitle, v.labels.knowledgeTitle, v.labels.educationTitle, v.labels.projectsTitle]) expect(pos(hidden)).toBe(-1);
    // one-column: the order is the chosen one; modern: main column order (experience before profile)
    expect(pos(v.labels.experienceTitle)).toBeLessThan(pos(v.labels.profileTitle));
  });
}
