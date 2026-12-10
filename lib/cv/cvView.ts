import { getTranslations } from "next-intl/server";
import { cvContactLines } from "./cvData";
import { loadCvProjectGroups, type CvProjectGroup } from "./cvProjects";
import { EMAIL_ADDRESSES } from "./emailVariants";
import type { CvOptions } from "./options";
import { otherRoleLine, selectCerts, selectCompetencies, selectKnowledge, selectRoles, type CvCert, type CvKnowledge, type CvRole } from "./profileContent";

export interface CvLabels {
  available: string;
  seeking: string;
  commitment: string;
  profileTitle: string;
  competenciesTitle: string;
  projectsTitle: string;
  experienceTitle: string;
  otherExperienceTitle: string;
  knowledgeTitle: string;
  educationTitle: string;
  certsTitle: string;
  languagesTitle: string;
  footerNote: string;
}

export interface CvView {
  variant: CvOptions["variant"];
  locale: string;
  role: string;
  specialties: string;
  profile: string;
  contact: string[];
  competencies: string[];
  knowledge: CvKnowledge[];
  education: { title: string; detail: string }[];
  certs: CvCert[];
  languages: { lang: string; level: string }[];
  roles: CvRole[];
  otherRoles: string[];
  projectGroups: CvProjectGroup[];
  footerLine: string;
  labels: CvLabels;
}

function uniq<T>(items: T[], key: (item: T) => string): T[] {
  const seen = new Set<string>();
  return items.filter((i) => (seen.has(key(i)) ? false : (seen.add(key(i)), true)));
}

/** Resolves every localized string and selection once, so each template only lays them out. */
export async function loadCvView(locale: string, options: CvOptions): Promise<CvView> {
  const { variant } = options;
  const [t, te, ts, tg] = await Promise.all([
    getTranslations({ locale, namespace: "cv" }),
    getTranslations({ locale, namespace: "experience" }),
    getTranslations({ locale, namespace: "cvSystems" }),
    getTranslations({ locale, namespace: "cvGeneral" }),
  ]);
  const general = variant === "general";
  const systems = variant === "systems";

  const competencies = general
    ? uniq([...selectCompetencies(t.raw("competencies") as string[], "fullstack"), ...selectCompetencies(ts.raw("competencies") as string[], "systems")], (c) => c)
    : selectCompetencies((systems ? ts : t).raw("competencies") as string[], variant);
  const knowledge = general
    ? uniq([...selectKnowledge(ts.raw("knowledge") as CvKnowledge[], "systems"), ...selectKnowledge(t.raw("knowledge") as CvKnowledge[], "fullstack")], (k) => k.area)
    : selectKnowledge((systems ? ts : t).raw("knowledge") as CvKnowledge[], variant);
  const { full, other } = selectRoles(te.raw("roles") as CvRole[], variant);

  return {
    variant,
    locale,
    role: general ? tg("role") : systems ? ts("role") : t("cvRole"),
    specialties: general ? tg("specialties") : systems ? ts("specialties") : t("cvSpecialties"),
    profile: general ? tg("profile") : systems ? ts("profile") : t("cvProfile"),
    contact: cvContactLines({ locale, email: EMAIL_ADDRESSES[options.email], residency: ts("residency") }),
    competencies,
    knowledge,
    education: ts.raw("education") as { title: string; detail: string }[],
    certs: selectCerts(t.raw("certs") as CvCert[], variant),
    languages: t.raw("languages") as { lang: string; level: string }[],
    roles: full,
    otherRoles: other.map(otherRoleLine),
    projectGroups: await loadCvProjectGroups(locale, variant),
    footerLine: `${ts("nationality")} · ${ts("license")}`,
    labels: {
      available: t("available"),
      seeking: t("seeking"),
      commitment: t("commitment"),
      profileTitle: t("profileTitle"),
      competenciesTitle: t("competenciesTitle"),
      projectsTitle: t("projectsTitle"),
      experienceTitle: t("experienceTitle"),
      otherExperienceTitle: t("otherExperienceTitle"),
      knowledgeTitle: t("knowledgeTitle"),
      educationTitle: ts("educationTitle"),
      certsTitle: t("certsTitle"),
      languagesTitle: t("languagesTitle"),
      footerNote: t("footerNote"),
    },
  };
}
