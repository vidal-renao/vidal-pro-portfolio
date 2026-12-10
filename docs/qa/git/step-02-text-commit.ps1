# VIDAL ECOSYSTEM - T9 Git 2: un commit con los ajustes de texto SEO/marca. Sin push, sin PR, sin merge.
# Uso: cd <repo>; Set-ExecutionPolicy -Scope Process Bypass; .\docs\qa\git\step-02-text-commit.ps1
$ErrorActionPreference = "Stop"
$root = (Get-Location).Path
if (-not (Test-Path (Join-Path $root ".git"))) { Write-Host "ERROR: ejecuta el script en la raiz de vidal-pro-portfolio." -ForegroundColor Red; exit 1 }
$branch = git branch --show-current
if ($branch -ne "feat/portfolio-v3-2026-12") { Write-Host "ERROR: rama actual '$branch'." -ForegroundColor Red; exit 1 }

$paths = @("app/[locale]/layout.tsx","messages/de.json","messages/en.json","messages/es.json","README.md","tests/e2e/phase2-dual-pillar.spec.ts","tests/e2e/portfolio-v3-a11y.spec.ts","CHANGELOG.md","docs/qa/seo-brand-review-2026-12.md","docs/qa/run-tests.ps1","docs/qa/git/step-02-text-commit.ps1")
$msg = "fix(content): shorten home meta descriptions, rename M365 lab and correct ReservaFacil copy`n`nHome meta descriptions 156-159 characters (tagline kept). Lab title is now Microsoft 365 & Hybrid Identity Lab (repo name unchanged). ReservaFacil copy no longer claims accounts or sign-in, which the public README does not confirm. run-tests.ps1 gains -Workers and a port 3101 check. The axe home tests get a 60 s timeout because they timed out under parallel load.`n`nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`nClaude-Session: https://claude.ai/code/session_01VGhuGJxxLaqJQEKBYNPDFh`n"

Write-Host "`nT9 Git 2: commit de textos" -ForegroundColor Cyan
Write-Host "Rama: $branch / HEAD: $(git rev-parse --short HEAD)"
git reset -q
$specs = @(); foreach ($p in $paths) { $specs += ":(literal)$p" }
git add -- @specs
if ($LASTEXITCODE -ne 0) { Write-Host "ERROR en git add." -ForegroundColor Red; git reset -q; exit 1 }
git diff --cached --numstat --ignore-space-at-eol
$ans = Read-Host "`nCrear el commit? (s/si/y/n)"
if ($ans -notmatch '^(s|si|y|yes)$') { git reset -q; Write-Host "Cancelado."; exit 0 }
$f = New-TemporaryFile
[System.IO.File]::WriteAllText($f.FullName, $msg, (New-Object System.Text.UTF8Encoding($false)))
git commit -q -F $f.FullName
$code = $LASTEXITCODE
Remove-Item $f.FullName
if ($code -ne 0) { Write-Host "ERROR en git commit." -ForegroundColor Red; exit 1 }
git log --oneline -3
Write-Host "`nSin commitear (esperado: baseline-raw, __pycache__):"
git status --short
