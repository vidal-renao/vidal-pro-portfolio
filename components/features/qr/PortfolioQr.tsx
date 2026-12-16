import { getTranslations } from "next-intl/server";
import { SITE } from "@/content/site";
import { Download } from "@/components/ui/icons";
import { encodeQr, qrPathData, qrPngDataUri, qrSvgMarkup, qrViewSize, svgDataUri } from "@/lib/qr";
import { QrSvg } from "./QrSvg";

const FILE_BASE = "vidal-ecosystem-portfolio-qr";

/** QR code of the portfolio address with its caption and two print-ready downloads. Generated on the server. */
export async function PortfolioQr({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "contact" });
  const qr = encodeQr(SITE.url);
  const png = await qrPngDataUri(SITE.url);
  const svg = svgDataUri(qrSvgMarkup(SITE.url));
  const file = "file-link flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg border border-line bg-white/[0.04] px-4 text-sm font-semibold text-ink";
  return (
    <div className="rounded-3xl border border-line-strong bg-raised p-5 sm:p-7">
      <p className="text-xl font-bold text-ink">{t("qr_title")}</p>
      <div className="mt-4 flex flex-col items-center gap-5 sm:flex-row sm:items-center">
        <QrSvg path={qrPathData(qr)} viewSize={qrViewSize(qr)} label={t("qr_alt")} className="h-44 w-44 flex-none rounded-2xl" />
        <div className="flex w-full flex-col gap-3">
          <p className="text-base leading-relaxed text-muted">{t("qr_caption")}</p>
          <p className="break-all text-sm text-dim">{SITE.url.replace("https://", "")}</p>
          <div className="flex gap-2">
            <a href={svg} download={`${FILE_BASE}.svg`} className={file}><Download size={15} />{t("qr_download_svg")}</a>
            <a href={png} download={`${FILE_BASE}.png`} className={file}><Download size={15} />{t("qr_download_png")}</a>
          </div>
        </div>
      </div>
    </div>
  );
}
