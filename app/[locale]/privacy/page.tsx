import type { Metadata } from "next";
import Link from "next/link";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { SITE } from "@/content/site";
import { SiteFooter } from "@/components/layout/SiteFooter";

interface Section {
  heading: string;
  body: string;
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "privacy" });
  return {
    title: `${t("title")} | Vidal Reñao`,
    alternates: {
      canonical: `${SITE.url}/${locale}/privacy`,
      languages: { ...Object.fromEntries(routing.locales.map((l) => [l, `${SITE.url}/${l}/privacy`])), "x-default": `${SITE.url}/en/privacy` },
    },
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

/** Short, factual privacy notice. It states what the site does; it makes no legal-compliance claim. */
export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "privacy" });
  const sections = t.raw("sections") as Section[];
  return (
    <>
      <main id="main" className="mx-auto max-w-3xl px-6 py-10">
        <Link href={`/${locale}`} className="text-sm text-muted hover:text-ink">← {t("back")}</Link>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink">{t("title")}</h1>
        <p className="mt-2 text-sm text-dim">{t("updated")}</p>
        <p className="mt-6 text-base leading-relaxed text-muted">{t("intro")}</p>
        <section className="mt-8">
          <h2 className="text-xl font-semibold text-ink">{t("controller.heading")}</h2>
          <p className="mt-2 text-base leading-relaxed text-muted">
            {t("controller.body")} <a href={`mailto:${SITE.email}`} className="text-ink underline underline-offset-4">{SITE.email}</a>
          </p>
        </section>
        {sections.map((s) => (
          <section key={s.heading} className="mt-8">
            <h2 className="text-xl font-semibold text-ink">{s.heading}</h2>
            <p className="mt-2 text-base leading-relaxed text-muted">{s.body}</p>
          </section>
        ))}
      </main>
      <SiteFooter locale={locale} sectionBasePath={`/${locale}`} />
    </>
  );
}
