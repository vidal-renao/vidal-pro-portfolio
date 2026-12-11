import { test, expect } from "@playwright/test";
import { resolveLayout } from "../../lib/cv/layout";
import { CV_TEMPLATES, parseCvOptions } from "../../lib/cv/options";

const layout = (raw: Record<string, string>) => resolveLayout(parseCvOptions(raw, "en"));

test("each template has its default header and section bars", () => {
  expect(layout({ template: "ats" })).toMatchObject({ template: "ats", head: "line", bars: "rule" });
  expect(layout({ template: "classic" })).toMatchObject({ head: "line", bars: "fill" });
  expect(layout({ template: "minimal" })).toMatchObject({ head: "none", bars: "rule" });
  expect(layout({ template: "executive" })).toMatchObject({ head: "band", bars: "fill" });
  expect(layout({ template: "modern" })).toMatchObject({ template: "modern", head: "side" });
});

test("the header choice overrides the template default", () => {
  expect(layout({ template: "executive", header: "none" }).head).toBe("none");
  expect(layout({ template: "ats", header: "band" }).head).toBe("band");
  expect(layout({ template: "classic", header: "auto" }).head).toBe("line");
});

test("modern without a header becomes minimal; band and line are ignored on modern", () => {
  expect(layout({ template: "modern", header: "none" })).toMatchObject({ template: "minimal", head: "none" });
  expect(layout({ template: "modern", header: "band" })).toMatchObject({ template: "modern", head: "side" });
  expect(layout({ template: "modern", header: "line" })).toMatchObject({ template: "modern", head: "side" });
});

test("density compact is carried and every template resolves", () => {
  expect(layout({ density: "compact" }).compact).toBe(true);
  for (const template of CV_TEMPLATES) expect(layout({ template }).template).toBeTruthy();
});
