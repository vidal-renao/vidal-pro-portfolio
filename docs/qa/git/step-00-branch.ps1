# VIDAL ECOSYSTEM - Paso 0: crear la rama de trabajo feat/portfolio-v3-2026-12
# Parte del commit actual, conserva los cambios sin commitear (docs/, tests/, scripts). No hace fetch, push ni merge.
$ErrorActionPreference = "Stop"
$root = (Get-Location).Path
if (-not (Test-Path (Join-Path $root ".git"))) { Write-Host "ERROR: ejecuta el script en la raiz de vidal-pro-portfolio." -ForegroundColor Red; exit 1 }
$target = "feat/portfolio-v3-2026-12"
$current = git rev-parse --abbrev-ref HEAD
Write-Host "`nPaso 0: rama de trabajo" -ForegroundColor Cyan
Write-Host "Rama actual : $current"
Write-Host "Commit      : $(git rev-parse --short HEAD)"
Write-Host "Se creara   : $target (desde este commit)"
Write-Host "`nEstado del arbol:"
git status --short
if (git branch --list $target) { Write-Host "`nLa rama $target ya existe." -ForegroundColor Yellow; $ok = Read-Host "Cambiar a ella? (s/si/n)"; if ($ok -in @("s","si","S","SI","Si")) { git switch $target } ; git branch --show-current; exit 0 }
$ok = Read-Host "`nCrear la rama y cambiar a ella? (s/si/n)"
if ($ok -notin @("s", "si", "S", "SI", "Si", "y")) { Write-Host "Cancelado."; exit 0 }
git switch -c $target
Write-Host "`nRama actual: $(git branch --show-current)" -ForegroundColor Green
git status -sb
