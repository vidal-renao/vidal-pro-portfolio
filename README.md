# Vidal Reñao — Professional Portfolio

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js&logoColor=white)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![i18n](https://img.shields.io/badge/i18n-ES%20%7C%20DE%20%7C%20EN-4F46E5)](https://next-intl.dev)
[![Playwright](https://img.shields.io/badge/Playwright-E2E-2EAD33?logo=playwright&logoColor=white)](https://playwright.dev)
[![Vercel](https://img.shields.io/badge/Deployed-Vercel-000?logo=vercel)](https://vidal-pro-portfolio.vercel.app)

**Live:** [vidal-pro-portfolio.vercel.app](https://vidal-pro-portfolio.vercel.app)

One-page portfolio (ES/DE/EN) for IT infrastructure and AI work in Switzerland. Every project,
certificate and figure on the page can be opened and checked — see
[`docs/portfolio-audit-2026-10.md`](docs/portfolio-audit-2026-10.md).

Lighthouse mobile (production build): Performance 92–93 · Accessibility 100 · Best practices 100.

---

## Architecture

```mermaid
flowchart LR
  C[content/*.ts<br/>projects · credentials · site] --> S[components/sections<br/>Server Components]
  M[messages/es·de·en.json<br/>all copy + CV data] --> S
  S --> P["app/[locale]/page.tsx<br/>SSG per locale"]
  S --> F[components/features<br/>client islands]
  M --> API[/api/career-profile<br/>JobPilot sync/]
  M --> CV[/print · /api/download<br/>CV PDF + Word/]
```

```text
app/
├── [locale]/page.tsx        ← one page, sections in recruiter order (static per locale)
├── [locale]/layout.tsx      ← fonts (self-hosted Geist), metadata, JSON-LD
├── [locale]/print/          ← printable CV (PDF via browser print)
└── api/
    ├── contact/             ← Zod · honeypot · 3 req/h per IP · SMTP
    ├── download/            ← CV as .docx
    └── career-profile/      ← CV JSON for JobPilot AI (contract: do not change shape)
content/                     ← typed data, single source of truth (no copy)
├── projects.ts
├── credentials.ts
└── site.ts                  ← contact data, section order
components/
├── layout/                  ← SiteHeader (active section, mobile sheet), SiteFooter
├── sections/                ← one Server Component per section
├── features/projects/       ← ProjectExplorer: search + category/stack filters
├── features/contact/        ← ContactForm, CopyEmail, CvDownload
└── ui/                      ← Section, Chip, inline SVG icons
lib/                         ← CV builders (docx, e-mail variants), career-profile builder
messages/                    ← es/de/en copy
tests/e2e/                   ← Playwright, desktop + Pixel 7
```

Only the header, project explorer and contact widgets ship JavaScript to the browser.

## How to add content

**A project** — add an entry to `content/projects.ts` (`slug`, `categories`, `status`, `stack`,
`url`, `repo` or `null` if private, optional `image` in `public/screenshots/` as WebP, optional
`bridge: true` when it connects both pillars), then
`projects.items.<slug>` = `{ title, summary, highlights[3] }` in the three message files.
Only add projects whose URL works for an anonymous visitor. Categories: `systems` (IT Systems & Cloud),
`ai`, `saas`, `client`; status `lab` marks a documented lab in a public repository.
To show it in the downloadable CV too, add its slug to `projects` in the matching variant plan of
`lib/cv/profileContent.ts`; the CV reuses the card's title, summary, status and stack.

**A certificate** — put the PDF in `public/assets/certs/`, add `{ key, group, pdf }` to
`content/credentials.ts`, and `certifications.<key>_title` / `_issuer` (plus the other keys used
by existing entries) in the three message files. `pdf: null` shows "available on request".

The e2e suite checks that every project has a safe outbound link and every certificate PDF exists.

## Routes

| Route | Purpose |
|---|---|
| `/es` · `/de` · `/en` | Portfolio |
| `/[locale]/projects/[slug]` | Localized project details, metadata and structured data from existing project content |
| `/[locale]/print?variant=..&email=..` | Printable CV |
| `/api/download?format=word&locale=..&email=..` | CV `.docx` |
| `/[locale]/opengraph-image` · `/[locale]/twitter-image` | 1200×630 share card per locale, prerendered from the messages |
| `/api/career-profile` | CV JSON (schema v1) consumed by JobPilot AI; CDN cache 5 min, ETag |
| `POST /api/contact` | Contact form; returns 503 if SMTP is not configured (form shows the e-mail fallback) |

Legacy `/[locale]/consultation`, `/brand` and `/labs/*` redirect (308) to `/[locale]#contact`.

Project detail pages reuse `content/projects.ts` and `projects.items` translations. The sitemap includes
the three homepages and all 33 localized project pages, with language alternates and no fabricated
modification dates. Project titles link to details while existing external links and filters remain available.
Details retain all source highlights and use CreativeWork for the documented lab and client projects,
SoftwareApplication for the other projects. Shared header/footer section links return to the localized
homepage; language switching retains the project slug. See
[`docs/project-detail-seo-2026-12.md`](docs/project-detail-seo-2026-12.md) for scope and validation.

## Environment variables

Only the contact form needs configuration (`.env.example`):

| Variable | Description |
|---|---|
| `SMTP_HOST` / `SMTP_PORT` | SMTP server (465 SSL or 587 STARTTLS) |
| `SMTP_USER` / `SMTP_PASS` | SMTP credentials |
| `CONTACT_TO` | Recipient of contact messages |

## Commands

```bash
npm ci
npm run dev          # localhost:3000
npm run build        # production build
npm run lint && npm run typecheck
npm run test:e2e     # needs a build; starts `next start` on :3101
npm run audit        # production dependencies, high+ severity
```

Local runs can reuse an existing Chromium with `PW_CHROMIUM_PATH=/path/to/chrome`.

## CI

`.github/workflows/ci.yml` (Node 22): **quality** (lint + typecheck) · **build-and-test**
(build + Playwright desktop/mobile) · **security** (`npm audit` on production deps) ·
**enterprise-evidence** (screenshots, axe, Lighthouse, link check) on every PR into `main` and every push to `main`.
Vercel deploys `main`.

## Security headers

`next.config.ts` sends a Content-Security-Policy (self + `formspree.io` for the contact form,
`vercel.live` for the preview toolbar, `frame-ancestors 'none'`), `Referrer-Policy:
strict-origin-when-cross-origin`, a restrictive `Permissions-Policy`, `X-Content-Type-Options` and
`X-Frame-Options`. Adding an external script, font or API means adding its origin to the CSP.

## Privacy

No analytics, trackers or external fonts. Contact messages are forwarded by e-mail only, never
stored. `/api/career-profile` contains no phone number or e-mail address.

## Profile content consistency

Academic qualifications are shared by the education section, printable CV and DOCX export through
`cvSystems.education` in all three locales. DAI was completed in 2011 (diploma issued in 2012);
ASIR was completed in 2014. Cisco course completion is described as training, not a professional
CCNA certification.

## JobPilot showcase (2026-10-28)

The English project card uses verified rule-based matching and EN/DE/ES document
claims. JobPilot links carry the portfolio locale (`/install?lang=en` from `/en`),
including its screenshot link. The public install screenshot replaces the Spanish
account screenshot so the showcase contains no personal application data.

## Premium dual-career identity (2026-11-08)

The site deliberately retains **two equal professional tracks**: **Full-Stack Developer** (software, SaaS, AI and automation) and **IT Systems Administrator** (enterprise infrastructure, Microsoft 365, Windows Server, Entra ID, virtualisation and networking).

A dedicated `Specializations` section is shown after the hero in every locale. Navigation, brand, premium visual tokens and footer share a consistent accessible design, built on existing Next.js server components and CSS; no new runtime dependencies. Technical evidence and original chronology are not rewritten.

Specification, EARS requirements, QA gates and release boundaries: [`docs/portfolio-premium-2026-11.md`](docs/portfolio-premium-2026-11.md).

**Release policy:** the redesign stays on `feat/portfolio-premium-dual-career` until CI, visual review and explicit production release approval. The existing `/api/career-profile` contract, targeted Fullstack/AI and Systems CV downloads, and all three languages must remain operational.

## Two pillars (2026-11-24)

The page presents **IT Systems & Cloud** and **Software & AI** with equal weight: pillar labels on the
specialization cards, a contact link per pillar that preselects the form purpose (`career` or
`business`), skills grouped per pillar (systems areas from `cvSystems.knowledge`, software areas from
`cv.knowledge` entries tagged `pillar: "software"`), and HelpDesk AI plus the Enterprise M365 & Hybrid
Identity Lab (a simulated company with 12 employees: Entra ID, MFA, Defender, Intune and hybrid identity
with Entra Connect; repo `vidal-renao/m365-enterprise-lab`) marked as the bridge between both. The `pillar` tag is stripped from `/api/career-profile`,
so the JobPilot contract is unchanged.
