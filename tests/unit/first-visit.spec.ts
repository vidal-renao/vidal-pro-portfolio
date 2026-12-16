import { test, expect } from "@playwright/test";
import { QR_SEEN_KEY, claimFirstVisit, isQrExcludedPath } from "../../lib/first-visit";

function memory() {
  const data = new Map<string, string>();
  return { data, getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => { data.set(k, v); } };
}

test("the first visit is claimed once and remembered", () => {
  const s = memory();
  expect(claimFirstVisit(s)).toBe(true);
  expect(s.data.get(QR_SEEN_KEY)).toBe("1");
  expect(claimFirstVisit(s)).toBe(false);
});

test("a visitor who has already seen it is never shown it again", () => {
  const s = memory();
  s.data.set(QR_SEEN_KEY, "1");
  expect(claimFirstVisit(s)).toBe(false);
});

test("an unusable storage never shows the card", () => {
  const boom = () => { throw new Error("denied"); };
  expect(claimFirstVisit(null)).toBe(false);
  expect(claimFirstVisit({ getItem: boom, setItem: () => undefined })).toBe(false);
  expect(claimFirstVisit({ getItem: () => null, setItem: boom })).toBe(false);
});

test("the card stays off the CV, print and privacy pages", () => {
  for (const p of ["/cv", "/cv/", "/print", "/privacy", "/print/x"]) expect(isQrExcludedPath(p)).toBe(true);
  for (const p of ["/", "/projects/helpdesk-ai", "/cvx", "/printer", "/privacy-extra"]) expect(isQrExcludedPath(p)).toBe(false);
});

import { RECEDE_AFTER_MS, shouldRecedeOnScroll } from "../../lib/first-visit";

test("the auto-shown card recedes after a while or once the first screen has been scrolled past", () => {
  expect(RECEDE_AFTER_MS).toBeGreaterThanOrEqual(8000);
  expect(RECEDE_AFTER_MS).toBeLessThanOrEqual(15000);
  expect(shouldRecedeOnScroll(0, 800)).toBe(false);
  expect(shouldRecedeOnScroll(500, 800)).toBe(false);
  expect(shouldRecedeOnScroll(700, 800)).toBe(true);
});
