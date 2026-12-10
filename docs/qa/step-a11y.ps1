# VE-PORTFOLIO-V3 T9 - instala @axe-core/playwright (devDependency) y ejecuta el test a11y.
# Uso: cd <repo>; Set-ExecutionPolicy -Scope Process Bypass; .\docs\qa\step-a11y.ps1
$ErrorActionPreference = "Stop"
$repo = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
Set-Location $repo

Write-Host "`nPaso T9a: axe-core" -ForegroundColor Cyan
Write-Host "Rama: $(git rev-parse --abbrev-ref HEAD)"
Write-Host "Cambios: npm install -D @axe-core/playwright (package.json y package-lock.json)"
$ans = Read-Host "Continuar? (s/si/y/n)"
if ($ans -notmatch '^(s|si|y|yes)$') { Write-Host "Cancelado."; exit 1 }

npm install -D "@axe-core/playwright"
if ($LASTEXITCODE -ne 0) { Write-Host "npm install fallo (exit $LASTEXITCODE)" -ForegroundColor Red; exit $LASTEXITCODE }

Write-Host "`nVersion instalada:" -ForegroundColor Cyan
npm ls @axe-core/playwright --depth=0

Write-Host "`nEjecutando test a11y (incluye build)" -ForegroundColor Cyan
.\docs\qa\run-tests.ps1 -Filter "portfolio-v3-a11y"
exit $LASTEXITCODE
