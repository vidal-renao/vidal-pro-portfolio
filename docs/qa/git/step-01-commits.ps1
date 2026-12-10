# VIDAL ECOSYSTEM - T9 Paso Git 1: crea 6 commits agrupados por area en feat/portfolio-v3-2026-12.
# NO hace push, NO abre PR, NO hace merge, NO toca next.config.ts (solo cambia fin de linea) ni docs/qa/baseline-raw.
# Uso: cd <repo>; Set-ExecutionPolicy -Scope Process Bypass; .\docs\qa\git\step-01-commits.ps1
$ErrorActionPreference = "Stop"
$root = (Get-Location).Path
if (-not (Test-Path (Join-Path $root ".git"))) { Write-Host "ERROR: ejecuta el script en la raiz de vidal-pro-portfolio." -ForegroundColor Red; exit 1 }
$branch = git branch --show-current
if ($branch -ne "feat/portfolio-v3-2026-12") { Write-Host "ERROR: rama actual '$branch', se esperaba feat/portfolio-v3-2026-12." -ForegroundColor Red; exit 1 }
if (Get-ChildItem -Path ".git" -Filter "*.lock" -ErrorAction SilentlyContinue) { Write-Host "ERROR: hay ficheros .lock en .git. Cierra otros procesos Git y borra el .lock manualmente." -ForegroundColor Red; exit 1 }

$trailer = "Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`nClaude-Session: https://claude.ai/code/session_01VGhuGJxxLaqJQEKBYNPDFh"

$groups = @(
  @{ Msg = "feat(projects): add ReservaFacil as in-development, remove MatchPoint AI`n`nNew ProjectStatus in-development (excluded from the hero counter), 11 projects in DE/EN/ES, HelpDesk marked demo with corrected repo link, dnamar without code link, MatchPoint removed from the generated CV."
     Paths = @("content/projects.ts","messages/de.json","messages/en.json","messages/es.json","components/features/projects/ProjectCard.tsx","components/sections/Projects.tsx","components/sections/Hero.tsx","lib/cv/profileContent.ts","tests/e2e/portfolio-v3-status.spec.ts","tests/e2e/portfolio-v3-projects.spec.ts","tests/e2e/portfolio-v3-reservafacil.spec.ts","tests/e2e/portfolio.spec.ts","tests/e2e/phase2-dual-pillar.spec.ts") },
  @{ Msg = "feat(seo): add ItemList JSON-LD to the home page`n`nPure builder in lib/seo/projectsItemList.ts. Home now emits two JSON-LD scripts; detail pages emit no ItemList."
     Paths = @("lib/seo","app/[locale]/page.tsx","tests/e2e/portfolio-v3-itemlist.spec.ts","tests/e2e/seo-indexability.spec.ts","tests/e2e/project-detail-seo.spec.ts") },
  @{ Msg = "perf: fix hero layout shift with font display optional and prioritise detail image`n`nGeist via own localFont with display optional (CLS 0 locally), fetchPriority high on the project screenshot. Tests delay woff2 to reproduce the shift."
     Paths = @("app/fonts.ts","app/[locale]/layout.tsx","app/[locale]/projects/[slug]/page.tsx","tests/e2e/portfolio-v3-layout-shift.spec.ts","tests/e2e/portfolio-v3-lcp.spec.ts") },
  @{ Msg = "feat(brand): refine VE mark (A+) and replace PNG icons`n`nClean joins and longer arms in BrandMark and ve-mark.svg. favicon, apple-touch-icon and icon-192 now carry the mark instead of the portrait. Geometry and icon invariants are tested."
     Paths = @("components/ui/BrandMark.tsx","public/icons/ve-mark.svg","public/icons/favicon-32.png","public/icons/icon-192.png","public/icons/apple-touch-icon.png","brand/banners/render-avatar.mjs","brand/mark-proposal","tests/e2e/portfolio-v3-brand-mark.spec.ts","tests/e2e/brand-unified-identity.spec.ts"); Exclude = @("brand/mark-proposal/__pycache__") },
  @{ Msg = "test(a11y): add axe-core WCAG 2.1 A/AA gate`n`n@axe-core/playwright as devDependency. Blocks serious and critical violations on the home (de/en/es) and every project detail page."
     Paths = @("package.json","package-lock.json","tests/e2e/portfolio-v3-a11y.spec.ts") },
  @{ Msg = "docs: add spec, plan, ADRs, QA evidence, changelog and memory for portfolio v3`n`nCLAUDE.md no longer lists Framer Motion (ADR-0004)."
     Paths = @("CLAUDE.md","MEMORY.md","CHANGELOG.md","docs/adr","docs/journal","docs/specs","docs/plans","docs/qa"); Exclude = @("docs/qa/baseline-raw") }
)

Write-Host "`nT9 Git 1: commits agrupados" -ForegroundColor Cyan
Write-Host "Rama: $branch / HEAD: $(git rev-parse --short HEAD)"
Write-Host "Se crearan $($groups.Count) commits. Sin push, sin PR, sin merge."
Write-Host "Fuera de los commits: next.config.ts, docs/qa/baseline-raw, brand/mark-proposal/__pycache__."
git status --short
$ok = Read-Host "`nContinuar? (s/si/y/n)"
if ($ok -notmatch '^(s|si|y|yes)$') { Write-Host "Cancelado."; exit 0 }

$i = 0
foreach ($g in $groups) {
  $i++
  git reset -q
  $specs = @()
  foreach ($p in $g.Paths) { $specs += ":(literal)$p" }
  foreach ($e in @($g.Exclude)) { if ($e) { $specs += ":(exclude,literal)$e" } }
  git add -- @specs
  if ($LASTEXITCODE -ne 0) { Write-Host "ERROR en git add (grupo $i)." -ForegroundColor Red; git reset -q; exit 1 }
  $staged = git diff --cached --name-only
  if (-not $staged) { Write-Host "Grupo $i : nada que commitear, se omite." -ForegroundColor Yellow; continue }
  Write-Host "`n--- Commit $i/$($groups.Count): $(($g.Msg -split "`n")[0])" -ForegroundColor Cyan
  git diff --cached --numstat --ignore-space-at-eol | Select-Object -First 40
  Write-Host "($(@($staged).Count) ficheros)"
  $msgFile = New-TemporaryFile
  [System.IO.File]::WriteAllText($msgFile.FullName, "$($g.Msg)`n`n$trailer`n", (New-Object System.Text.UTF8Encoding($false)))
  $ans = Read-Host "Crear este commit? (s/si/y/n)"
  if ($ans -notmatch '^(s|si|y|yes)$') { Write-Host "Omitido."; git reset -q; Remove-Item $msgFile.FullName; continue }
  git commit -q -F $msgFile.FullName
  Remove-Item $msgFile.FullName
  if ($LASTEXITCODE -ne 0) { Write-Host "ERROR en git commit (grupo $i)." -ForegroundColor Red; exit 1 }
  Write-Host "OK: $(git log --oneline -1)" -ForegroundColor Green
}
git reset -q
Write-Host "`nResultado:" -ForegroundColor Cyan
git log --oneline -8
Write-Host "`nSin commitear (esperado: next.config.ts, baseline-raw, __pycache__):"
git status --short
