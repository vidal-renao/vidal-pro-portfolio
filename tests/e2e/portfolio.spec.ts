import { expect, test } from "@playwright/test";
import { PROJECTS } from "../../content/projects";
import { CREDENTIALS } from "../../content/credentials";

const cards = (page: import("@playwright/test").Page) => page.locator("#projects article");

test.describe("projects explorer", () => {
  test("lists every project and filters by search, category and stack", async ({ page }) => {
    await page.goto("/es");
    await expect(cards(page)).toHaveCount(PROJECTS.length);

    const search = page.getByRole("searchbox");
    await search.fill("n8n");
    await expect(cards(page)).toHaveCount(1);
    await expect(cards(page).first().locator("h3")).toHaveText("FlowPilot AI");

    await search.fill("ALEMAN"); // accent- and case-insensitive
    await expect(cards(page)).toHaveCount(2);

    await search.fill("zzzz");
    await expect(page.getByText("Ningún proyecto coincide con la búsqueda.")).toBeVisible();
    await page.locator("#projects").getByRole("button", { name: "Limpiar filtros" }).last().click();
    await expect(cards(page)).toHaveCount(PROJECTS.length);

    const client = page.getByRole("button", { name: /Proyecto de cliente/ });
    await client.click();
    await expect(client).toHaveAttribute("aria-pressed", "true");
    await expect(cards(page)).toHaveCount(PROJECTS.filter((p) => p.categories.includes("client")).length);

    await page.getByRole("button", { name: /Todos/ }).click();
    await cards(page).first().getByRole("button", { name: "MCP" }).click();
    await expect(search).toHaveValue("MCP");
    await expect(cards(page)).toHaveCount(1);
  });

  test("every project links out safely; private repos show no code link", async ({ page }) => {
    await page.goto("/en");
    const links = await page.locator('#projects a:has-text("Open")').evaluateAll((as) =>
      as.map((a) => ({ href: a.getAttribute("href") ?? "", target: a.getAttribute("target"), rel: a.getAttribute("rel") ?? "" })),
    );
    expect(links).toHaveLength(PROJECTS.length);
    for (const l of links) {
      expect(l.href.startsWith("https://")).toBe(true);
      expect(l.target).toBe("_blank");
      expect(l.rel).toContain("noopener");
    }
    const jobpilot = page.locator("#projects article", { hasText: "JobPilot AI" });
    await expect(jobpilot.getByRole("link", { name: /Code/ })).toHaveAttribute("href", "https://github.com/vidal-renao/jobpilot-ai");
    await expect(jobpilot.getByText("Private code")).toHaveCount(0);
    const dnamar = page.locator("#projects article", { has: page.locator('a[href="/en/projects/dnamar"]') });
    // Cards past the first ones are collapsed on phones, so assert presence in the DOM, not visibility.
    await expect(dnamar.getByText("Private code")).toHaveCount(1);
    await expect(dnamar.getByRole("link", { name: /^Code/ })).toHaveCount(0);
    await expect(jobpilot.getByRole("link", { name: /Open/ })).toHaveAttribute("href", "https://jobpilot-ai-lake.vercel.app/install?lang=en");
    await expect(jobpilot).toContainText("Rule-based matching");
    await expect(jobpilot).toContainText("English, German or Spanish");
  });
});

test.describe("content", () => {
  test("credentials: every AI certificate is listed and every PDF exists", async ({ page, request }) => {
    await page.goto("/de");
    await expect(page.locator("#credentials ul").first().locator("> li")).toHaveCount(CREDENTIALS.filter((c) => c.group === "ai").length);
    for (const c of CREDENTIALS.filter((c) => c.pdf)) {
      expect((await request.head(c.pdf!)).status(), c.pdf!).toBe(200);
    }
  });

  test("experience: three key achievements visible, the rest expand on demand", async ({ page }) => {
    await page.goto("/es");
    const role = page.locator('#experience [data-role="lutelco-2021"]');
    await expect(role.locator("ul").first().locator("> li")).toHaveCount(3);
    const toggle = role.locator("[data-expand-role]");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toHaveText(/Ver 6 logros más/);
    await expect(role.getByText("Microsoft Intune")).toBeHidden();
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(role.getByText("Microsoft Intune").first()).toBeVisible();
    await expect(toggle).toHaveText(/Mostrar menos/);
    await expect(role.getByRole("list", { name: "Stack tecnológico" })).toBeVisible();
  });

  test("CV download offers both focuses in three languages", async ({ page, request }) => {
    await page.goto("/en");
    await expect(page.locator("#cv a")).toHaveCount(7); // 3 languages x (PDF, Word) + link to /cv
    await page.locator("#cv").getByRole("button", { name: "IT systems" }).click();
    await expect(page.locator("#cv a").first()).toHaveAttribute("href", /variant=systems/);
    const word = await request.get("/api/download?format=word&locale=de&email=outlook&variant=fullstack");
    expect(word.status()).toBe(200);
    expect(word.headers()["content-type"]).toContain("wordprocessingml");
  });

  test("printed CV only contains the selected profile", async ({ page }) => {
    await page.goto("/en/print?variant=systems");
    await expect(page.locator(".cv")).toHaveAttribute("data-cv-variant", "systems");
    await expect(page.locator(".cv")).not.toContainText("BIG School");
    await expect(page.locator(".cv")).toContainText("Other Experience");
    await page.goto("/en/print?variant=fullstack");
    await expect(page.locator(".cv")).toContainText("BIG School");
    await expect(page.locator(".cv .cv-project")).toHaveCount(5);
    await expect(page.locator(".cv")).toContainText("FlowPilot AI");
    await expect(page.locator(".cv")).not.toContainText("Microsoft labs");
    await expect(page.locator(".cv")).not.toContainText("Systems administration —");
    await expect(page.locator(".cv")).not.toContainText("CCNA");
  });

  test("career profile API keeps its contract (JobPilot sync)", async ({ request }) => {
    const res = await request.get("/api/career-profile");
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.schemaVersion).toBe(1);
    expect(Object.keys(body.locales).sort()).toEqual(["de", "en", "es"]);
    expect(body.contentHash).toMatch(/^[a-f0-9]{64}$/);
    // CV, letter and portfolio share one source: what the printed CV states is what JobPilot receives.
    expect(body.workPreferences.seeksPermanent).toBe(true);
    expect(body.locales.de.availability).toBe("Sofort verfügbar · Gesucht: Festanstellung 80–100 %");
    expect(body.locales.de.commitment).toBe("Bereit für Pikett, Reisen, flexible Arbeitszeiten und Umzug");
  });

  test("removed pages redirect to contact", async ({ request }) => {
    const res = await request.get("/es/consultation", { maxRedirects: 0 });
    expect(res.status()).toBe(308);
    expect(res.headers()["location"]).toContain("/es#contact");
  });
});

test.describe("navigation", () => {
  test("desktop: section links mark the current section; skip link comes first", async ({ page, isMobile }) => {
    test.skip(isMobile, "desktop navigation");
    await page.goto("/es");
    await page.keyboard.press("Tab");
    await expect(page.locator(":focus")).toHaveText("Saltar al contenido");
    const link = page.locator('nav[aria-label="Main"] a[href="#experience"]');
    await link.click();
    await expect(link).toHaveAttribute("aria-current", "location");
  });

  test("mobile: menu opens, navigates, closes with Escape and switches language", async ({ page, isMobile }) => {
    test.skip(!isMobile, "mobile navigation");
    await page.goto("/de");
    const menu = page.locator("#mobile-nav");
    await expect(menu).toBeHidden();
    await page.getByRole("button", { name: "Menü" }).click();
    await expect(menu).toBeVisible();
    await menu.locator('a[href="#credentials"]').click();
    await expect(menu).toBeHidden();
    await page.getByRole("button", { name: "Menü" }).click();
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await page.getByRole("button", { name: "Menü" }).click();
    await menu.locator("[data-language-switch] summary").click();
    await menu.getByRole("link", { name: "English" }).click();
    await expect(page).toHaveURL(/\/en$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
});
