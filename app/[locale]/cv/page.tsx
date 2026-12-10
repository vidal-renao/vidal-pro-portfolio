import type { Metadata } from "next";
import Link from "next/link";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { CvGenerator } from "@/components/features/cv/CvGenerator";
import { parseCvOptions } from "@/lib/cv/options";
import { routing } from "@/i18n/routing";

// Not indexed and not linked from the navigation until Word parity ships (PR C).
export const metadata: Metadata = {
  title: "CV",
  robots: { index: false, follow: false },
};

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
