import { test, expect } from "@playwright/test";
import { shareLink, type ShareEnv } from "../../lib/share";

const url = "https://vidal-pro-portfolio.vercel.app";

test("uses the native share sheet when there is one", async () => {
  const calls: unknown[] = [];
  const env: ShareEnv = { share: async (d) => { calls.push(d); }, writeText: async () => { throw new Error("must not copy"); } };
  expect(await shareLink(env, { url, title: "Vidal Reñao" })).toBe("shared");
  expect(calls).toEqual([{ url, title: "Vidal Reñao" }]);
});

test("a dismissed share sheet is not an error and does not copy", async () => {
  const env: ShareEnv = { share: async () => { throw new DOMException("closed", "AbortError"); }, writeText: async () => { throw new Error("must not copy"); } };
  expect(await shareLink(env, { url, title: "x" })).toBe("cancelled");
});

test("copies the link when sharing is unavailable or fails", async () => {
  const copied: string[] = [];
  const writeText = async (t: string) => { copied.push(t); };
  expect(await shareLink({ writeText }, { url, title: "x" })).toBe("copied");
  expect(await shareLink({ share: async () => { throw new Error("denied"); }, writeText }, { url, title: "x" })).toBe("copied");
  expect(copied).toEqual([url, url]);
});

test("reports failure when nothing works", async () => {
  expect(await shareLink({}, { url, title: "x" })).toBe("failed");
  expect(await shareLink({ writeText: async () => { throw new Error("denied"); } }, { url, title: "x" })).toBe("failed");
});
