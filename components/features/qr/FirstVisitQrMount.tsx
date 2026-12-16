import { getTranslations } from "next-intl/server";
import { SITE } from "@/content/site";
import { encodeQr, qrPathData, qrViewSize } from "@/lib/qr";
import { FirstVisitQr } from "./FirstVisitQr";

/** Server side of the first-visit card: encodes the address once and hands plain props to the client. */
export async function FirstVisitQrMount({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "ui.firstVisit" });
  const qr = encodeQr(SITE.url);
  return (
    <FirstVisitQr
      path={qrPathData(qr)}
      viewSize={qrViewSize(qr)}
      url={SITE.url}
      host={SITE.url.replace("https://", "")}
      name={SITE.shortName}
      labels={{ title: t("title"), role: t("role"), caption: t("caption"), alt: t("alt"), close: t("close"), share: t("share"), copied: t("copied"), copyFailed: t("copyFailed") }}
    />
  );
}
