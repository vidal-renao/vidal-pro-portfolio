import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { geistSans } from "@/app/fonts";
import { routing } from "@/i18n/routing";
import { Analytics } from "@vercel/analytics/next";
import { SITE } from "@/content/site";
import { FirstVisitQrMount } from "@/components/features/qr/FirstVisitQrMount";
import "@/app/globals.css";

const BASE_URL = SITE.url;

const META: Record<string, { title: string; description: string; keywords: string[] }> = {
  en: {
    title: "Vidal Reñao | IT Systems Administrator & Full-Stack Developer",
    description: "Reliable IT today. AI-ready tomorrow. Systems administration, full-stack development for Switzerland and Liechtenstein: Microsoft 365, Entra ID, AI automation.",
    keywords: ["Vidal Reñao", "VIDAL ECOSYSTEM", "VIDALECOSYSTEM", "Fullstack Developer Switzerland", "AI Solutions Switzerland", "AI Automation Liechtenstein", "Systems Administrator Switzerland", "IT Infrastructure Switzerland", "Microsoft 365", "Entra ID", "Next.js", "Supabase"],
  },
  de: {
    title: "Vidal Reñao | IT-Systemadministrator & Full-Stack-Entwickler",
    description: "Zuverlässige IT heute. Bereit für KI morgen. Systemadministration, Full-Stack und KI-Automatisierung in der Schweiz und Liechtenstein: Microsoft 365, Entra ID.",
    keywords: ["Vidal Reñao", "VIDAL ECOSYSTEM", "VIDALECOSYSTEM", "Fullstack Entwickler Schweiz", "KI Automatisierung Schweiz", "KI Lösungen", "Systemadministrator Liechtenstein", "IT System Engineer Schweiz", "Microsoft 365", "Entra ID", "Next.js", "Supabase"],
  },
  es: {
    title: "Vidal Reñao | Administrador de Sistemas IT y Desarrollador Full-Stack",
    description: "IT fiable hoy. Preparada para la IA mañana. Sistemas IT y desarrollo full-stack para Suiza y Liechtenstein: Microsoft 365, Entra ID y automatización con IA.",
    keywords: ["Vidal Reñao", "VIDAL ECOSYSTEM", "VIDALECOSYSTEM", "Fullstack Developer", "AI Solutions", "IA para empresas", "Automation", "automatización empresarial", "Administrador de Sistemas", "System Admin", "Suiza", "Liechtenstein", "Next.js", "Microsoft 365"],
  },
};

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const meta = META[locale] ?? META.en;

  return {
    title: meta.title,
    description: meta.description,
    keywords: meta.keywords,
    metadataBase: new URL(BASE_URL),
    verification: { google: process.env.GOOGLE_SITE_VERIFICATION || "8E5L_H0K-yv5EjGWhb48A08eNjp7iFVGvYeN_cY3i3Y" },
    alternates: {
      canonical: `${BASE_URL}/${locale}`,
      languages: { en: `${BASE_URL}/en`, de: `${BASE_URL}/de`, es: `${BASE_URL}/es`, "x-default": `${BASE_URL}/en` },
    },
    openGraph: {
      type: "profile",
      url: `${BASE_URL}/${locale}`,
      title: meta.title,
      description: meta.description,
      siteName: "VIDAL ECOSYSTEM — Vidal Reñao",
      // og:image and twitter:image come from ./opengraph-image.tsx and ./twitter-image.tsx (1200×630, per locale).
      locale: locale === "de" ? "de_CH" : locale === "es" ? "es_ES" : "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title: meta.title,
      description: meta.description,
    },
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

/** One consistent identity graph; avoid asserting an unverified registered local business. */
function structuredData(locale: string, degreeNames: string[]) {
  const pageUrl = `${BASE_URL}/${locale}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite", "@id": `${BASE_URL}/#website`,
        name: "VIDAL ECOSYSTEM", alternateName: ["Vidal Ecosystem", "VIDALECOSYSTEM", "Vidal Reñao Portfolio"],
        url: BASE_URL, inLanguage: ["de", "en", "es"],
      },
      {
        "@type": "Person", "@id": `${BASE_URL}/#person`,
        name: "Vidal Reñao", alternateName: "Vidal Reñao Lopelo",
        url: BASE_URL, image: `${BASE_URL}${SITE.photo}`,
        jobTitle: ["IT Systems Administrator", "Full-Stack Developer"],
        knowsAbout: ["Artificial intelligence", "AI Automation", "AI Solutions", "Fullstack Development", "Next.js", "TypeScript", "Supabase", "Microsoft 365", "Microsoft Entra ID", "Active Directory", "Windows Server", "IT infrastructure"],
        knowsLanguage: ["de", "en", "es"],
        workLocation: [{ "@type": "Country", name: "Switzerland" }, { "@type": "Country", name: "Liechtenstein" }],
        sameAs: [SITE.linkedin, SITE.github],
        hasCredential: degreeNames.map((name) => ({
          "@type": "EducationalOccupationalCredential", name, credentialCategory: "degree",
        })),
        makesOffer: [
          "IT Systems Administration & Cloud Infrastructure (Microsoft 365, Entra ID, Windows Server)",
          "Full-Stack Web Engineering & AI Automation for Businesses",
        ].map((name) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name, areaServed: ["Switzerland", "Liechtenstein"] },
        })),
      },
      {
        "@type": "ProfilePage", "@id": `${pageUrl}#webpage`,
        url: pageUrl, name: META[locale]?.title ?? META.en.title,
        description: META[locale]?.description ?? META.en.description,
        inLanguage: locale, isPartOf: { "@id": `${BASE_URL}/#website` },
        mainEntity: { "@id": `${BASE_URL}/#person` },
      },
    ],
  };
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  // Static rendering per locale: copy is resolved on the server; client components get plain props.
  setRequestLocale(locale);
  const education = await getTranslations({ locale, namespace: "cvSystems" });
  // Only the verified ASIR and DAI degrees; continuing training is excluded.
  const degreeNames = [education("education.0.title"), education("education.1.title")];

  return (
    <html lang={locale} className={geistSans.variable}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData(locale, degreeNames)).replace(/</g, "\\u003c") }} />
        {children}
        <FirstVisitQrMount locale={locale} />
        {/* Cookie-free visit statistics; production deployments only, so previews, CI and local runs send nothing. */}
        {process.env.VERCEL_ENV === "production" && <Analytics />}
      </body>
    </html>
  );
}
