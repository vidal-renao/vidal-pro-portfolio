# VIDAL ECOSYSTEM - Repite solo la linea base E2E (instala Chromium de Playwright si falta)
# Requiere el build previo (.next) del mismo commit. No modifica codigo fuente.
$ErrorActionPreference = "Continue"
$root = (Get-Location).Path
if (-not (Test-Path (Join-Path $root "package.json"))) { Write-Host "ERROR: ejecuta el script en la raiz de vidal-pro-portfolio." -ForegroundColor Red; exit 1 }
if (-not (Test-Path (Join-Path $root ".next"))) { Write-Host "ERROR: falta .next. Ejecuta antes npm run build." -ForegroundColor Red; exit 1 }

Write-Host "`nLinea base E2E" -ForegroundColor Cyan
Write-Host "Commit: $(git rev-parse --short HEAD) / rama: $(git rev-parse --abbrev-ref HEAD)"
Write-Host "Causa del fallo anterior: faltaba el navegador de Playwright (334 de 386 pruebas)."
Write-Host "Se hara: npx playwright install chromium (descarga unos 150 MB) y npm run test:e2e (puerto 3101)."
$ok = Read-Host "Continuar? (s/si/n)"
if ($ok -notin @("s", "si", "S", "SI", "Si", "y")) { Write-Host "Cancelado."; exit 0 }

$raw = Join-Path $root "docs/qa/baseline-raw"
New-Item -ItemType Directory -Force -Path $raw | Out-Null

Write-Host "`n== Instalando Chromium ==" -ForegroundColor Yellow
cmd /c "npx playwright install chromium > `"$raw\playwright-install.log`" 2>&1"
Write-Host "install -> exit $LASTEXITCODE"
if ($LASTEXITCODE -ne 0) { Write-Host "Fallo la instalacion. Revisa docs/qa/baseline-raw/playwright-install.log" -ForegroundColor Red; exit 1 }

Write-Host "`n== E2E ==" -ForegroundColor Yellow
$sw = [Diagnostics.Stopwatch]::StartNew()
cmd /c "npm run test:e2e > `"$raw\e2e.log`" 2>&1"
$code = $LASTEXITCODE
$sw.Stop()
$summary = (Select-String -Path "$raw\e2e.log" -Pattern "^\s+\d+ (passed|failed|skipped|flaky|did not run)" | ForEach-Object { $_.Line.Trim() }) -join " / "
Write-Host "e2e -> exit $code ($([math]::Round($sw.Elapsed.TotalSeconds))s)"
Write-Host "Resumen: $summary"

# Actualiza las filas e2e del informe de linea base
$mdPath = Join-Path $root "docs/qa/portfolio-baseline.md"
if (Test-Path $mdPath) {
  $lines = Get-Content $mdPath -Encoding UTF8 | Where-Object { $_ -notmatch '^\| e2e' }
  $out = @()
  foreach ($l in $lines) {
    $out += $l
    if ($l -match '^\| typecheck|^\| build') { $last = $out.Count - 1 }
  }
  $idx = ($out | Select-String -Pattern '^\| build' | Select-Object -First 1).LineNumber
  $new = @("| e2e | exit $code ($([math]::Round($sw.Elapsed.TotalSeconds))s), repetido con Chromium instalado |", "| e2e-resumen | $summary |")
  $out = $out[0..($idx - 1)] + $new + $out[$idx..($out.Count - 1)]
  $out | Set-Content -Path $mdPath -Encoding UTF8
  Write-Host "Actualizado docs/qa/portfolio-baseline.md"
}
Write-Host "`nListo. Pega aqui el resumen." -ForegroundColor Green
