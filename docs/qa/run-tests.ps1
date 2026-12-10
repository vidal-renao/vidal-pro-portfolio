# VIDAL ECOSYSTEM - Ejecuta tests E2E concretos (build + Playwright). No modifica codigo fuente.
# Uso: .\docs\qa\run-tests.ps1 -Filter portfolio-v3-status        (build + esa spec)
#      .\docs\qa\run-tests.ps1 -Filter portfolio-v3-status -SkipBuild
#      .\docs\qa\run-tests.ps1 -Filter "a b" -Checks                (varias specs + lint + typecheck)
#      .\docs\qa\run-tests.ps1 -Filter portfolio -Workers 2       (menos paralelismo si la maquina va justa)
#      .\docs\qa\run-tests.ps1                                    (suite completa)
param([string]$Filter = "", [switch]$SkipBuild, [switch]$Checks, [int]$Workers = 0)
$ErrorActionPreference = "Continue"
$root = (Get-Location).Path
if (-not (Test-Path (Join-Path $root "package.json"))) { Write-Host "ERROR: ejecuta el script en la raiz de vidal-pro-portfolio." -ForegroundColor Red; exit 1 }

Write-Host "`nTests E2E" -ForegroundColor Cyan
Write-Host "Rama: $(git rev-parse --abbrev-ref HEAD) / commit $(git rev-parse --short HEAD)"
Write-Host "Filtro: $(if ($Filter) { $Filter } else { '(suite completa)' }) / build: $(if ($SkipBuild) { 'omitido' } else { 'si' })"
$ok = Read-Host "Continuar? (s/si/n)"
if ($ok -notin @("s", "si", "S", "SI", "Si", "y")) { Write-Host "Cancelado."; exit 0 }

# Un servidor antiguo en 3101 serviria un build viejo (reuseExistingServer) o se corromperia durante el build.
$busy = Get-NetTCPConnection -LocalPort 3101 -State Listen -ErrorAction SilentlyContinue
if ($busy) { Write-Host "ERROR: el puerto 3101 ya esta en uso (PID $($busy[0].OwningProcess)). Cierra ese proceso y reintenta." -ForegroundColor Red; exit 1 }

$raw = Join-Path $root "docs/qa/baseline-raw"
New-Item -ItemType Directory -Force -Path $raw | Out-Null

if ($Checks) {
  foreach ($step in @("lint", "typecheck")) {
    Write-Host "`n== $step ==" -ForegroundColor Yellow
    cmd /c "npm run $step > `"$raw\last-$step.log`" 2>&1"
    Write-Host "$step -> exit $LASTEXITCODE"
    if ($LASTEXITCODE -ne 0) { Write-Host "Fallo $step. Ultimas lineas:" -ForegroundColor Red; Get-Content "$raw\last-$step.log" -Tail 25; exit 1 }
  }
}

if (-not $SkipBuild) {
  Write-Host "`n== build ==" -ForegroundColor Yellow
  cmd /c "npm run build > `"$raw\last-build.log`" 2>&1"
  Write-Host "build -> exit $LASTEXITCODE"
  if ($LASTEXITCODE -ne 0) { Write-Host "El build fallo. Ultimas lineas:" -ForegroundColor Red; Get-Content "$raw\last-build.log" -Tail 25; exit 1 }
}

Write-Host "`n== playwright ==" -ForegroundColor Yellow
$log = "$raw\last-e2e.log"
$w = if ($Workers -gt 0) { "--workers=$Workers" } else { "" }
$cmd = "npx playwright test $Filter $w --reporter=list > `"$log`" 2>&1"
$sw = [Diagnostics.Stopwatch]::StartNew()
cmd /c $cmd
$code = $LASTEXITCODE
$sw.Stop()
Write-Host "playwright -> exit $code ($([math]::Round($sw.Elapsed.TotalSeconds))s)"
$sum = Select-String -Path $log -Pattern "^\s+\d+ (passed|failed|skipped|flaky|did not run)" | ForEach-Object { $_.Line.Trim() }
Write-Host "Resumen: $($sum -join ' / ')"
$fails = Select-String -Path $log -Pattern "^\s+\d+\) " | ForEach-Object { $_.Line.Trim() } | Select-Object -First 25
if ($fails) { Write-Host "`nPrimeros fallos:" -ForegroundColor Red; $fails | ForEach-Object { Write-Host "  $_" } }
$err = Select-String -Path $log -Pattern "Error:|TypeError|ReferenceError|expect\(" | ForEach-Object { $_.Line.Trim() } | Select-Object -Unique -First 8
if ($err) { Write-Host "`nErrores representativos:" -ForegroundColor Yellow; $err | ForEach-Object { Write-Host "  $_" } }
Write-Host "`nLog completo: docs/qa/baseline-raw/last-e2e.log" -ForegroundColor Green
