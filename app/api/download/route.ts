import { NextRequest, NextResponse } from "next/server";
import { routing } from "@/i18n/routing";
import { buildCvDocx } from "@/lib/cv/buildCvDocx";
import { shapePhoto, type ShapedPhoto } from "@/lib/cv/cvPhoto";
import { parseCvOptions } from "@/lib/cv/options";
import { resolveTheme } from "@/lib/cv/themes";

function isSupportedLocale(value: string): value is (typeof routing.locales)[number] {
  return (routing.locales as readonly string[]).includes(value);
}

// public/ is not on the serverless filesystem, so read the photo from our own origin
async function loadPhoto(origin: string): Promise<Buffer | undefined> {
  try {
    const res = await fetch(`${origin}/Photo.jpg`, { cache: "force-cache" });
    return res.ok ? Buffer.from(await res.arrayBuffer()) : undefined;
  } catch {
    return undefined;
  }
}

const FILE_SUFFIX = { fullstack: "", systems: "_Systems", general: "_General" } as const;

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const format = params.get("format") ?? "word";
  const localeParam = params.get("locale") ?? routing.defaultLocale;

  if (format !== "word") {
    return NextResponse.json({ error: "Invalid format" }, { status: 400 });
  }

  if (!isSupportedLocale(localeParam)) {
    return NextResponse.json({ error: "Invalid locale" }, { status: 400 });
  }

  const options = parseCvOptions(Object.fromEntries(params.entries()), localeParam);
  let photo: ShapedPhoto | undefined;
  if (options.photo) {
    const raw = await loadPhoto(request.nextUrl.origin);
    if (raw) photo = await shapePhoto(raw, options.shape, resolveTheme(options.palette, options.accent).accent.slice(1));
  }
  const buffer = await buildCvDocx(localeParam, options, photo);

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="Vidal_Renao_CV_${localeParam.toUpperCase()}${FILE_SUFFIX[options.variant]}.docx"`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "strict-origin-when-cross-origin",
    },
  });
}
