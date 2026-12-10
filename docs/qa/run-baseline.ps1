# VIDAL ECOSYSTEM - Linea base del portfolio (solo medicion; no modifica codigo fuente)
# Ejecutar desde la raiz del repo. Escribe en docs/qa/baseline-raw/ y docs/qa/portfolio-baseline.md
$ErrorActionPreference = "Continue"
$root = (Get-Location).Path
if (-not (Test-Path (Join-Path $root "package.json"))) { Write-Host "ERROR: ejecuta el script en la raiz de vidal-pro-portfolio." -ForegroundColor Red; exit 1 }

Write-Host "`nLinea base del portfolio" -ForegroundColor Cyan
Write-Host "Rama actual : $(git rev-parse --abbrev-ref HEAD)"
Write-Host "Commit      : $(git rev-parse --short HEAD)"
Write-Host "Se ejecutaran: lint, typecheck, build, E2E y Lighthouse (movil y escritorio) sobre /en, /de, /es y una ficha."
Write-Host "Tarda varios minutos. No cambia codigo ni Git. Genera archivos en docs/qa/."
$ok = Read-Host "Continuar? (s/n)"
if ($ok -ne "s") { Write-Host "Cancelado."; exit 0 }

$raw = Join-Path $root "docs/qa/baseline-raw"
New-Item -ItemType Directory -Force -Path $raw | Out-Null
$results = [ordered]@{}

function Run-Step($name, $cmd) {
  Write-Host "`n== $name ==" -ForegroundColor Yellow
  $log = Join-Path $raw "$name.log"
  $sw = [Diagnostics.Stopwatch]::StartNew()
  cmd /c "$cmd > `"$log`" 2>&1"
  $code = $LASTEXITCODE
  $sw.Stop()
  $results[$name] = "exit $code ($([math]::Round($sw.Elapsed.TotalSeconds))s)"
  Write-Host "$name -> exit $code"
  return $code
}

Run-Step "lint" "npm run lint" | Out-Null
Run-Step "typecheck" "npm run typecheck" | Out-Null
$buildCode = Run-Step "build" "npm run build"

if ($buildCode -ne 0) {
  Write-Host "El build fallo: se omiten E2E y Lighthouse (necesitan build)." -ForegroundColor Red
  $results["e2e"] = "omitido (build fallido)"
  $results["lighthouse"] = "omitido (build fallido)"
} else {
  Run-Step "e2e" "npm run test:e2e" | Out-Null
  $e2eSummary = Select-String -Path (Join-Path $raw "e2e.log") -Pattern "\d+ (passed|failed|skipped|flaky)" | ForEach-Object { $_.Line.Trim() }
  $results["e2e-resumen"] = ($e2eSummary -join " | ")

  Write-Host "`n== Lighthouse ==" -ForegroundColor Yellow
  $port = 3102
  $server = Start-Process -FilePath "cmd.exe" -ArgumentList "/c npm run start -- --port $port" -PassThru -WindowStyle Hidden
  $ready = $false
  for ($i = 0; $i -lt 40; $i++) {
    try { $r = Invoke-WebRequest "http://localhost:$port/en" -UseBasicParsing -TimeoutSec 3; if ($r.StatusCode -eq 200) { $ready = $true; break } } catch {}
    Start-Sleep -Seconds 2
  }
  if (-not $ready) {
    Write-Host "El servidor no respondio en http://localhost:$port" -ForegroundColor Red
    $results["lighthouse"] = "servidor no disponible"
  } else {
    $pages = @("/en", "/de", "/es", "/en/projects/helpdesk-ai")
    $table = @()
    foreach ($mode in @("mobile", "desktop")) {
      foreach ($p in $pages) {
        $safe = ($p -replace "/", "_").Trim("_")
        $out = Join-Path $raw "lh-$mode-$safe.json"
        $presetArg = if ($mode -eq "desktop") { "--preset=desktop" } else { "" }
        Write-Host "Lighthouse $mode $p"
        cmd /c "npx lighthouse http://localhost:$port$p $presetArg --quiet --chrome-flags=`"--headless=new --no-sandbox`" --output=json --output-path=`"$out`" > nul 2>&1"
        if (Test-Path $out) {
          $j = Get-Content $out -Raw | ConvertFrom-Json
          $c = $j.categories
          $a = $j.audits
          $table += [pscustomobject]@{
            Modo = $mode; Pagina = $p
            Rendimiento = [math]::Round($c.performance.score * 100)
            Accesibilidad = [math]::Round($c.accessibility.score * 100)
            BuenasPracticas = [math]::Round($c.'best-practices'.score * 100)
            SEO = [math]::Round($c.seo.score * 100)
            LCP_s = [math]::Round($a.'largest-contentful-paint'.numericValue / 1000, 2)
            CLS = [math]::Round($a.'cumulative-layout-shift'.numericValue, 3)
            TBT_ms = [math]::Round($a.'total-blocking-time'.numericValue)
          }
        } else { $table += [pscustomobject]@{ Modo = $mode; Pagina = $p; Rendimiento = "fallo" } }
      }
    }
    $results["lighthouse"] = "ver tabla"
  }
  if ($server) { Stop-Process -Id $server.Id -Force -ErrorAction SilentlyContinue; Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue } }
}

# Informe
$md = @()
$md += "# Linea base del portfolio ($(Get-Date -Format 'yyyy-MM-dd HH:mm'))"
$md += ""
$md += "Rama ``$(git rev-parse --abbrev-ref HEAD)`` · commit ``$(git rev-parse --short HEAD)`` · medido en local sobre build de produccion (`next start`)."
$md += "Estado: **Verified** para lo medido aqui; axe y revision manual de teclado/lector: **Pending**."
$md += ""
$md += "| Paso | Resultado |"
$md += "|---|---|"
foreach ($k in $results.Keys) { $md += "| $k | $($results[$k]) |" }
if ($table) {
  $md += ""
  $md += "## Lighthouse"
  $md += ""
  $md += "| Modo | Pagina | Rend. | Acces. | Buenas pr. | SEO | LCP (s) | CLS | TBT (ms) |"
  $md += "|---|---|---|---|---|---|---|---|---|"
  foreach ($r in $table) { $md += "| $($r.Modo) | $($r.Pagina) | $($r.Rendimiento) | $($r.Accesibilidad) | $($r.BuenasPracticas) | $($r.SEO) | $($r.LCP_s) | $($r.CLS) | $($r.TBT_ms) |" }
}
$md += ""
$md += "Logs completos en docs/qa/baseline-raw/. Estos valores son el suelo: no se puede empeorar (RNF-PERF-01)."
$md | Set-Content -Path (Join-Path $root "docs/qa/portfolio-baseline.md") -Encoding UTF8

Write-Host "`nListo. Informe: docs/qa/portfolio-baseline.md" -ForegroundColor Green
$results.GetEnumerator() | ForEach-Object { Write-Host ("{0,-14} {1}" -f $_.Key, $_.Value) }
if ($table) { $table | Format-Table -AutoSize }
