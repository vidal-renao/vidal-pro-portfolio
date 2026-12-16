import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test, expect } from "@playwright/test";

interface Step { title: string; text: string }
interface Process { title: string; steps: Step[] }

const locales = ["en", "de", "es"] as const;
const read = (locale: string) => JSON.parse(readFileSync(join(__dirname, "../../messages", `${locale}.json`), "utf8"));
const processOf = (locale: string): Process | undefined => read(locale).projects.items["flowpilot-ai"].process;

for (const locale of locales) {
  test(`${locale}: FlowPilot AI explains how it was built, in 5 steps with real content`, () => {
    const process = processOf(locale);
    expect(process, "missing projects.items.flowpilot-ai.process").toBeDefined();
    expect(process!.title.length).toBeGreaterThan(3);
    expect(process!.steps).toHaveLength(5);
    for (const step of process!.steps) {
      expect(step.title.length).toBeGreaterThan(3);
      expect(step.text.length).toBeGreaterThan(60);
    }
  });

  test(`${locale}: the process names the real tooling and claims nothing unbuilt or private`, () => {
    const process = processOf(locale);
    const text = JSON.stringify(process);
    expect(text).toMatch(/Docker Desktop/);
    expect(text).toMatch(/Docker Compose/);
    expect(text).toMatch(/n8n/);
    expect(text).toMatch(/Trivy/);
    // Decided by the owner: Kubernetes/k3s is only planned, so it is not mentioned.
    expect(text).not.toMatch(/k3s|kubernetes/i);
    // No language levels or unverified legal claims in the public presence.
    expect(text).not.toMatch(/\bC1\b|\bB2\b|Mother tongue|nDSG-konform|GDPR[- ]compliant|compliant with/i);
  });
}

test("every locale has the same number of steps", () => {
  expect(new Set(locales.map((l) => processOf(l)?.steps.length)).size).toBe(1);
});

test("other projects do not get a process section", () => {
  for (const locale of locales) {
    const items = read(locale).projects.items as Record<string, { process?: unknown }>;
    for (const [slug, item] of Object.entries(items)) {
      if (slug !== "flowpilot-ai") expect(item.process, `${locale}/${slug}`).toBeUndefined();
    }
  }
});
