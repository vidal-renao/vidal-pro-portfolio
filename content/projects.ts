/**
 * Portfolio projects. Only projects a visitor can open and verify are listed (audit 2026-10-13,
 * see docs/portfolio-audit-2026-10.md). Copy lives in `messages/*.json` under `projects.items.<slug>`.
 * To add a project: add an entry here, its texts in the three message files and, optionally,
 * a screenshot in /public/screenshots.
 * Order: featured first, then the systems pillar, software and AI, and client sites last.
 * Only repositories verified as public are linked; private ones stay `repo: null`.
 */
export type ProjectCategory = "systems" | "ai" | "saas" | "client";
/**
 * "lab": a documented, reproducible lab in a public repository (no hosted demo).
 * "in-development": a public site and repository exist, but the core features are not implemented yet.
 */
export type ProjectStatus = "production" | "demo" | "staging" | "lab" | "in-development";

export interface Project {
  slug: string;
  categories: ProjectCategory[];
  status: ProjectStatus;
  stack: string[];
  /** Public URL a visitor can open. */
  url: string;
  /** null when the repository is private, so no dead link is rendered. */
  repo: string | null;
  image: string | null;
  featured?: boolean;
  /** Connects both pillars (IT systems and software/AI). */
  bridge?: boolean;
}

export const PROJECTS: Project[] = [
  {
    slug: "helpdesk-ai",
    categories: ["systems", "ai", "saas"],
    status: "demo",
    stack: ["Next.js", "TypeScript", "Supabase", "MCP", "Claude", "Zod"],
    url: "https://ticket-system-sigma-pink.vercel.app",
    repo: "https://github.com/vidal-renao/helpdesk-ai-ticket-system",
    image: "/screenshots/helpdesk-ai.png",
    featured: true,
    bridge: true,
  },
  {
    slug: "jobpilot-ai",
    categories: ["ai", "saas"],
    status: "production",
    stack: ["Next.js", "TypeScript", "Supabase", "PWA"],
    url: "https://jobpilot-ai-lake.vercel.app/install",
    repo: "https://github.com/vidal-renao/jobpilot-ai",
    image: "/screenshots/jobpilot-ai-en.png",
    featured: true,
  },
  {
    slug: "flowpilot-ai",
    categories: ["ai", "saas"],
    // MVP deployed on Vercel, processing test documents only until the first real client (repo ADR-0014).
    status: "staging",
    stack: ["Next.js", "Supabase", "n8n", "Docker Compose", "pgvector", "Zod"],
    url: "https://flowpilot-ai-teal-seven.vercel.app",
    repo: "https://github.com/vidal-renao/flowpilot-ai",
    image: null,
    featured: true,
  },
  {
    slug: "m365-lab",
    categories: ["systems"],
    status: "lab",
    stack: ["Microsoft 365", "Entra ID", "Entra Connect", "Intune", "Defender", "PowerShell"],
    url: "https://github.com/vidal-renao/m365-enterprise-lab",
    repo: "https://github.com/vidal-renao/m365-enterprise-lab",
    image: null,
    bridge: true,
  },
  {
    slug: "invoice-auto",
    categories: ["ai", "saas"],
    status: "demo",
    stack: ["Next.js", "Supabase", "Claude", "ISO 20022"],
    url: "https://invoice-auto-xi.vercel.app/es/demo/payments",
    repo: "https://github.com/vidal-renao/invoice-auto",
    image: "/screenshots/invoicepilot-pagos.png",
  },
  {
    slug: "waai",
    categories: ["ai", "saas"],
    status: "staging",
    stack: ["Next.js", "Supabase", "Claude", "pgvector"],
    url: "https://waai-saas.vercel.app",
    repo: "https://github.com/vidal-renao/waai-saas",
    image: "/screenshots/waai-saas.png",
  },
  {
    slug: "aura-ai",
    categories: ["ai", "saas"],
    status: "demo",
    stack: ["Next.js", "TypeScript", "Supabase", "Claude"],
    url: "https://aura-ai-smoky.vercel.app",
    repo: "https://github.com/vidal-renao/aura-ai",
    image: "/screenshots/aura-ai.png",
  },
  {
    slug: "reservafacil",
    categories: ["saas"],
    // Public site and repository exist; accounts and sign-in only, bookings are not implemented yet.
    status: "in-development",
    stack: ["Next.js", "Supabase", "PWA"],
    url: "https://reservafacil-sigma.vercel.app",
    repo: "https://github.com/vidal-renao/reservafacil",
    image: null,
  },
  {
    slug: "solarpilot",
    categories: ["saas"],
    status: "demo",
    stack: ["Next.js", "TypeScript", "Drizzle", "PVGIS"],
    url: "https://solarpilot-psi.vercel.app",
    repo: "https://github.com/vidal-renao/solarpilot",
    image: "/screenshots/solarpilot-preestudio.png",
  },
  {
    slug: "dnamar",
    categories: ["client"],
    status: "production",
    stack: ["Next.js", "TypeScript", "Nodemailer", "SEO"],
    url: "https://www.dnamar.ch",
    repo: null,
    image: "/screenshots/dnamar.webp",
  },
  {
    slug: "naturae",
    categories: ["client"],
    status: "production",
    stack: ["Next.js", "Supabase", "PWA"],
    url: "https://naturae-cosmetics.vercel.app",
    repo: null,
    image: "/screenshots/naturae-cosmetics-hero.png",
  },
];

/** Labs, client sites and projects still in development are described as CreativeWork in structured data. */
export function isCreativeWork(project: Pick<Project, "status" | "categories">): boolean {
  return project.status === "lab" || project.status === "in-development" || project.categories.includes("client");
}

/** Whether a project counts in the hero statistic: labs and projects in development are excluded. */
export function countsAsProject(project: Pick<Project, "status">): boolean {
  return project.status !== "lab" && project.status !== "in-development";
}

export const PROJECT_CATEGORIES: ProjectCategory[] = ["systems", "ai", "saas", "client"];
