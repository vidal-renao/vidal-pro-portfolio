import type { Metadata } from "next";
import { CvDocument } from "@/components/features/cv/CvDocument";
import PageFit from "@/components/features/cv/PageFit";
import PrintTrigger from "@/components/ui/PrintTrigger";
import { loadCvView } from "@/lib/cv/cvView";
import { parseCvOptions } from "@/lib/cv/options";

export const metadata: Metadata = {
  robots: { index: false, follow: false, nocache: true },
};

type Query = Record<string, string | undefined>;

export default async function PrintPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Query> }) {
  const { locale } = await params;
  const query = await searchParams;
  const options = parseCvOptions(query, locale);
  // Content language is chosen by the route; `lang` only matters to callers that build links.
  const view = await loadCvView(locale, options);

  return (
    <>
      <PrintTrigger auto={query.print === "1"} />
      <PageFit preview={query.preview === "1"} />
      <CvDocument view={view} options={options} />
    </>
  );
}
