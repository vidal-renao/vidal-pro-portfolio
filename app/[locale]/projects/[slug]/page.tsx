import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { PROJECTS, isCreativeWork } from "@/content/projects";
import { SITE, SECTIONS } from "@/content/site";
import { routing } from "@/i18n/routing";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Chip } from "@/components/ui/Section";
import { ArrowUpRight, CheckCircle, GitHub } from "@/components/ui/icons";

type Params = { locale: string; slug: string };
type Props = { params: Promise<Params> };

function resolveProject({ locale, slug }: Params) {
  if (!hasLocale(routing.locales, locale)) notFound();
  const project = PROJECTS.find((item) => item.slug === slug);
  if (!project) notFound();
  return { locale, project };
}

// The locale layout calls this once per locale: 11 slugs each, 33 pages overall.
export function generateStaticParams({ params }: { params: { locale: string } }) {
  return routing.locales.filter((locale) => locale === params.locale)
    .flatMap((locale) => PROJECTS.map(({ slug }) => ({ locale, slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, project } = resolveProject(await params);
  const t = await getTranslations({ locale, namespace: "projects.items" });
  const name = t(`${project.slug}.title`);
  const title = `${name} — Vidal Reñao | VIDAL ECOSYSTEM`;
  const description = t(`${project.slug}.summary`);
  const path = `/projects/${project.slug}`;
  const canonical = `${SITE.url}/${locale}${path}`;
  return {
    title,
    description,
    alternates: {
      canonical,
      languages: {
        ...Object.fromEntries(routing.locales.map((lang) => [lang, `${SITE.url}/${lang}${path}`])),
        "x-default": `${SITE.url}/en${path}`,
      },
    },
    openGraph: {
      type: "website", title, description, url: canonical,
      siteName: "VIDAL ECOSYSTEM — Vidal Reñao",
      locale: locale === "de" ? "de_CH" : locale === "es" ? "es_ES" : "en_US",
      images: [{ url: `${SITE.url}${project.image ?? `/${locale}/opengraph-image`}`, alt: name }],
    },
    twitter: {
      card: "summary_large_image", title, description,
      images: [{ url: `${SITE.url}${project.image ?? `/${locale}/twitter-image`}`, alt: name }],
    },
  };
}

interface ProcessStep { title: string; text: string }
interface ProjectProcess { title: string; steps: ProcessStep[] }

function parseProcess(raw: unknown, where: string): ProjectProcess {
  const value = raw as Partial<ProjectProcess> | null;
  const valid = typeof value?.title === "string" && Array.isArray(value.steps)
    && value.steps.every((step) => typeof step?.title === "string" && typeof step?.text === "string");
  if (!valid) throw new Error(`Invalid project process: ${where}`);
  return value as ProjectProcess;
}

export default async function ProjectDetailPage({ params }: Props) {
  const { locale, project } = resolveProject(await params);
  setRequestLocale(locale);
  const [t, ui, labels, nav] = await Promise.all([
    getTranslations({ locale, namespace: "projects.items" }),
    getTranslations({ locale, namespace: "ui.projectDetail" }),
    getTranslations({ locale, namespace: "ui.projects" }),
    getTranslations({ locale, namespace: "ui.nav" }),
  ]);
  const title = t(`${project.slug}.title`);
  const summary = t(`${project.slug}.summary`);
  const rawHighlights: unknown = t.raw(`${project.slug}.highlights`);
  if (!Array.isArray(rawHighlights) || !rawHighlights.every((item): item is string => typeof item === "string")) {
    throw new Error(`Invalid project highlights: ${locale}/${project.slug}`);
  }
  const process = t.has(`${project.slug}.process`) ? parseProcess(t.raw(`${project.slug}.process`), `${locale}/${project.slug}`) : null;
  const home = `/${locale}`;
  const path = `/projects/${project.slug}`;
  const canonical = `${SITE.url}${home}${path}`;
  const creativeWork = isCreativeWork(project);
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList", "@id": `${canonical}#breadcrumbs`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: ui("home"), item: `${SITE.url}${home}` },
          { "@type": "ListItem", position: 2, name: nav("projects"), item: `${SITE.url}${home}#projects` },
          { "@type": "ListItem", position: 3, name: title, item: canonical },
        ],
      },
      {
        "@type": creativeWork ? "CreativeWork" : "SoftwareApplication",
        "@id": `${canonical}#project`, name: title, description: summary,
        author: { "@id": `${SITE.url}/#person` }, inLanguage: locale,
        keywords: project.stack, url: project.url,
        ...(creativeWork ? {} : { applicationCategory: project.categories.map((category) => labels(`category.${category}`)).join(", ") }),
        ...(project.image ? { image: `${SITE.url}${project.image}` } : {}),
      },
    ],
  };
  const externalClass = "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-strong px-5 py-3 text-sm font-semibold text-ink transition-colors hover:border-accent hover:text-accent";

  return (
    <>
      <SiteHeader locale={locale} brand={SITE.shortName} sectionBasePath={home} languagePath={path}
        sections={SECTIONS.map(({ id, key }) => ({ id, label: nav(key) }))}
        labels={{ cv: nav("cv"), menu: nav("menu"), close: nav("close"), language: nav("language"), skip: nav("skip"), more: nav("more"), contact: nav("contact") }} />
      <main id="main" tabIndex={-1} className="px-4 pb-20 pt-28 sm:px-6 lg:pb-28 lg:pt-36">
        <div id="top" className="mx-auto max-w-6xl">
          <nav aria-label={ui("breadcrumb")} className="mb-10 text-sm text-muted">
            <ol className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <li><Link href={home} className="inline-flex min-h-11 items-center hover:text-accent">{ui("home")}</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link href={`${home}#projects`} className="inline-flex min-h-11 items-center hover:text-accent">{nav("projects")}</Link></li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="break-words text-ink">{title}</li>
            </ol>
          </nav>
          <article>
            <header className="grid gap-8 border-b border-line-strong pb-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-16">
              <div className="min-w-0">
                <p className="mb-5 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-accent">{ui("caseStudyLabel")}</p>
                <h1 className="break-words text-4xl font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-6xl">{title}</h1>
                <p className="mt-6 max-w-3xl text-lg leading-relaxed text-muted sm:text-xl">{summary}</p>
              </div>
              <div className="flex flex-col items-start gap-4 lg:border-l lg:border-line-strong lg:pl-8">
                <span data-project-status className="rounded-full border border-accent/40 bg-accent/10 px-3 py-1.5 text-sm font-semibold text-accent-strong">{labels(`status.${project.status}`)}</span>
                <ul className="flex flex-wrap gap-2">
                  {project.categories.map((category) => <li key={category}><Chip>{labels(`category.${category}`)}</Chip></li>)}
                </ul>
                {project.bridge && <span data-project-bridge className="text-sm font-medium text-sys-soft">{labels("bridge")}</span>}
              </div>
            </header>
            {project.image && (
              <div className="relative mt-10 aspect-video overflow-hidden rounded-2xl border border-line-strong bg-raised">
                <Image src={project.image} alt={ui("screenshotAlt", { title })} fill priority fetchPriority="high" sizes="(max-width: 1200px) 100vw, 1152px" className="object-cover object-top" />
              </div>
            )}
            <div className="grid gap-10 py-12 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-16">
              <section aria-labelledby="project-highlights-title">
                <h2 id="project-highlights-title" className="mb-6 text-2xl font-bold tracking-tight text-ink">{ui("highlightsLabel")}</h2>
                <ul data-project-highlights className="space-y-5">
                  {rawHighlights.map((highlight) => <li key={highlight} className="flex gap-3 text-base leading-relaxed text-muted"><CheckCircle size={20} className="mt-1 shrink-0 text-accent" />{highlight}</li>)}
                </ul>
                {process && (
                  <div data-project-process className="mt-12 border-t border-line-strong pt-10">
                    <h2 className="mb-6 text-2xl font-bold tracking-tight text-ink">{process.title}</h2>
                    <ol className="space-y-6">
                      {process.steps.map((step, index) => (
                        <li key={step.title} className="flex gap-4">
                          <span aria-hidden="true" className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full border border-accent/40 bg-accent/10 font-mono text-sm font-semibold text-accent-strong">{index + 1}</span>
                          <div className="min-w-0">
                            <h3 className="text-lg font-semibold text-ink">{step.title}</h3>
                            <p className="mt-2 text-base leading-relaxed text-muted">{step.text}</p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </section>
              <section aria-labelledby="project-stack-title" className="min-w-0 rounded-2xl border border-line bg-raised p-6">
                <h2 id="project-stack-title" className="mb-5 text-lg font-semibold text-ink">{ui("techStackLabel")}</h2>
                <ul data-project-stack className="flex flex-wrap gap-2">
                  {project.stack.map((tech) => <li key={tech}><Chip>{tech}</Chip></li>)}
                </ul>
              </section>
            </div>
            <div className="flex flex-wrap gap-3 border-t border-line-strong pt-8">
              <a href={project.url} target="_blank" rel="noopener noreferrer" className={externalClass}>{ui(`open.${project.status}`)}<ArrowUpRight size={18} /></a>
              {project.repo && <a href={project.repo} target="_blank" rel="noopener noreferrer" className={externalClass}><GitHub size={18} />{ui("sourceCodeLabel")}</a>}
            </div>
            <div className="mt-12 flex flex-col items-start justify-between gap-5 rounded-2xl border border-line-strong bg-raised p-6 sm:flex-row sm:items-center sm:p-8">
              <Link data-back-to-projects href={`${home}#projects`} className="inline-flex min-h-12 items-center text-sm font-medium text-muted underline underline-offset-4 hover:text-ink">{ui("backToProjects")}</Link>
              <Link data-project-contact href={`${home}#contact`} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3 text-center text-sm font-semibold text-accent-ink hover:bg-accent-strong">{ui("discussProjectCta")}<ArrowUpRight size={18} className="shrink-0" /></Link>
            </div>
          </article>
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, "\\u003c") }} />
      </main>
      <SiteFooter locale={locale} sectionBasePath={home} />
    </>
  );
}
