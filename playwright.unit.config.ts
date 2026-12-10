import { tmpdir } from "node:os";
import { join } from "node:path";
import { defineConfig } from "@playwright/test";

/** Pure unit tests (no browser, no server): `npm run test:unit`. Output goes to the temp folder, not the repo. */
export default defineConfig({
  testDir: "./tests/unit",
  outputDir: join(tmpdir(), "vidal-portfolio-unit-results"),
  fullyParallel: true,
  reporter: "list",
});
