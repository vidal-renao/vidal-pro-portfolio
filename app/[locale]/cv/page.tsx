import type { Metadata } from "next";
import Link from "next/link";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { CvGenerator } from "@/components/features/cv/CvGenerator";
import { parseCvOptions } from "@/lib/cv/options";
import { routing } from "@/i18n/routing";

const TITLES: Record<string, string> = {
  en: "CV generator | Vidal Reñao",
  de: "Lebenslauf-Generator | Vidal Reñao",
  es: "Generador de CV | Vidal Reñao",
};

// A configurable tool page: not indexed (every option combination would be a near-duplicate); reached from the contact section.
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: TITLES[locale] ?? TITLES.en, robots: { index: false, follow: true } };
}

type Query = Record<string, string | undefined>;

export default async function CvPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Query> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const options = parseCvOptions(await searchParams, locale);
  return (
    <main id="main" className="mx-auto max-w-6xl px-6 py-10">
      <Link href={`/${locale}`} className="text-sm text-muted hover:text-ink">← Vidal Reñao</Link>
      <h1 className="mt-4 mb-6 text-3xl font-bold tracking-tight text-ink">CV</h1>
      <CvGenerator locale={locale} initial={options} />
    </main>
  );
}
