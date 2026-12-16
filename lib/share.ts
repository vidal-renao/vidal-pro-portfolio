export interface ShareEnv {
  share?: (data: { url: string; title: string }) => Promise<void>;
  writeText?: (text: string) => Promise<void>;
}

export type ShareResult = "shared" | "copied" | "cancelled" | "failed";

/** Native share sheet when available (phones); otherwise copies the link. Closing the sheet is not an error. */
export async function shareLink(env: ShareEnv, data: { url: string; title: string }): Promise<ShareResult> {
  if (env.share) {
    try {
      await env.share(data);
      return "shared";
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return "cancelled";
    }
  }
  if (env.writeText) {
    try {
      await env.writeText(data.url);
      return "copied";
    } catch {
      return "failed";
    }
  }
  return "failed";
}
