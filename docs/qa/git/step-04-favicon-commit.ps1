# VIDAL ECOSYSTEM - T9 Git 4: commit del favicon.ico con la marca VE. Sin merge. Despues, push a la misma rama (la PR #41 se actualiza sola).
# Uso: cd <repo>; Set-ExecutionPolicy -Scope Process Bypass; .\docs\qa\git\step-04-favicon-commit.ps1
$ErrorActionPreference = "Stop"
$root = (Get-Location).Path
if (-not (Test-Path (Join-Path $root ".git"))) { Write-Host "ERROR: ejecuta el script en la raiz de vidal-pro-portfolio." -ForegroundColor Red; exit 1 }
$branch = git branch --show-current
if ($branch -ne "feat/portfolio-v3-2026-12") { Write-Host "ERROR: rama actual '$branch'." -ForegroundColor Red; exit 1 }
$paths = @("app/favicon.ico","tests/e2e/portfolio-v3-favicon-ico.spec.ts","CHANGELOG.md","docs/qa/git/step-04-favicon-commit.ps1")
$msg = "fix(brand): replace the default Next.js favicon.ico with the VE mark`n`nThe head declares /favicon.ico before the SVG and PNG icons, and the file was still the Create Next App default. New ICO generated from icon-192.png (16, 32, 48, 64 px); a test checks the header and that it contains brand-blue pixels.`n`nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`nClaude-Session: https://claude.ai/code/session_01VGhuGJxxLaqJQEKBYNPDFh`n"
git reset -q
$specs = @(); foreach ($p in $paths) { $specs += ":(literal)$p" }
git add -- @specs
git diff --cached --numstat --ignore-space-at-eol
$ans = Read-Host "`nCrear el commit? (s/si/y/n)"
if ($ans -notmatch '^(s|si|y|yes)$') { git reset -q; Write-Host "Cancelado."; exit 0 }
$f = New-TemporaryFile
[System.IO.File]::WriteAllText($f.FullName, $msg, (New-Object System.Text.UTF8Encoding($false)))
git commit -q -F $f.FullName
$code = $LASTEXITCODE
Remove-Item $f.FullName
if ($code -ne 0) { Write-Host "ERROR en git commit." -ForegroundColor Red; exit 1 }
git log --oneline -2
$push = Read-Host "`nHacer push a origin (actualiza la PR #41)? (s/si/y/n)"
if ($push -match '^(s|si|y|yes)$') { git push; Write-Host "Push hecho. Espera CI y el nuevo preview." -ForegroundColor Green } else { Write-Host "Push omitido." }
