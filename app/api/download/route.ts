import { NextRequest, NextResponse } from "next/server";
import { routing } from "@/i18n/routing";
import { buildCvDocx } from "@/lib/cv/buildCvDocx";
import { shapePhoto, type ShapedPhoto } from "@/lib/cv/cvPhoto";
import { parseCvOptions } from "@/lib/cv/options";
import { resolveBorderColor } from "@/lib/cv/photoStyle";
import { resolveTheme } from "@/lib/cv/themes";

function isSupportedLocale(value: string): value is (typeof routing.locales)[number] {
  return (routing.locales as readonly string[]).includes(value);
}

// public/ is not on the serverless filesystem, so read the photo from our own origin.
// Only a real JPEG/PNG is accepted: a protected preview answers with an HTML sign-in page,
// which must never end up inside the Word file as a broken image.
function isImage(bytes: Buffer): boolean {
  const jpeg = bytes[0] === 0xff && bytes[1] === 0xd8;
  const png = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  return jpeg || png;
}

async function loadPhoto(origin: string): Promise<Buffer | undefined> {
  try {
    // Set by Vercel only when "Protection Bypass for Automation" is enabled (preview deployments).
    const bypass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;
    const res = await fetch(`${origin}/Photo.jpg`, {
      cache: "force-cache",
      headers: bypass ? { "x-vercel-protection-bypass": bypass } : undefined,
    });
    if (!res.ok) return undefined;
    const bytes = Buffer.from(await res.arrayBuffer());
    return isImage(bytes) ? bytes : undefined;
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
    if (raw) {
      const theme = resolveTheme(options.palette, options.accent);
      photo = await shapePhoto(raw, { shape: options.shape, border: options.border, borderColor: resolveBorderColor(options.borderColor, theme), tone: options.photoTone, focus: options.photoFocus });
    }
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
