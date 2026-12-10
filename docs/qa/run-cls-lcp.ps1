# VIDAL ECOSYSTEM - Medicion repetida de CLS (escritorio /en) y LCP (movil, ficha HelpDesk AI)
# Solo mide: no modifica codigo. Requiere un build previo (npm run build). Ejecutar desde la raiz del repo.
param([string]$BaseUrl = "", [int]$Runs = 3)
$ErrorActionPreference = "Continue"
$root = (Get-Location).Path
if (-not (Test-Path (Join-Path $root "package.json"))) { Write-Host "ERROR: ejecuta el script en la raiz de vidal-pro-portfolio." -ForegroundColor Red; exit 1 }
if (-not $BaseUrl -and -not (Test-Path (Join-Path $root ".next"))) { Write-Host "ERROR: no hay build (.next). Ejecuta npm run build antes." -ForegroundColor Red; exit 1 }

Write-Host "`nMedicion CLS / LCP (Lighthouse, $Runs pasadas por caso)" -ForegroundColor Cyan
if ($BaseUrl) { Write-Host "Objetivo remoto: $BaseUrl" } else { Write-Host "Objetivo: build local (puerto 3103)" }
Write-Host "Casos: escritorio /en (CLS) y movil /en/projects/helpdesk-ai (LCP). Cada pasada tarda ~40 s."
$answer = Read-Host "Continuar? (s/si/n)"
if ($answer -notin @("s", "si", "y")) { Write-Host "Cancelado."; exit 0 }

$outDir = Join-Path $root "docs/qa/baseline-raw"
New-Item -ItemType Directory -Force -Path $outDir | Out-Null
$port = 3103
$server = $null
$ready = $false
if ($BaseUrl) { $ready = $true; $base = $BaseUrl.TrimEnd("/") } else { $base = "http://localhost:$port"
$server = Start-Process -FilePath "cmd.exe" -ArgumentList "/c npm run start -- --port $port" -PassThru -WindowStyle Hidden
for ($i = 0; $i -lt 40; $i++) {
  Start-Sleep -Seconds 2
  try { $r = Invoke-WebRequest "http://localhost:$port/en" -UseBasicParsing -TimeoutSec 3; if ($r.StatusCode -eq 200) { $ready = $true; break } } catch {}
}
}
if (-not $ready) { Write-Host "El servidor no respondio en el puerto $port" -ForegroundColor Red; if ($server) { Stop-Process -Id $server.Id -Force -ErrorAction SilentlyContinue }; exit 1 }

function Invoke-Lh($path, $mode, $tag) {
  $out = Join-Path $outDir "$tag.json"
  $preset = if ($mode -eq "desktop") { "--preset=desktop" } else { "" }
  cmd /c "npx lighthouse $base$path $preset --only-categories=performance --quiet --chrome-flags=`"--headless=new --no-sandbox`" --output=json --output-path=`"$out`" > nul 2>&1"
  if (Test-Path $out) { return (Get-Content $out -Raw -Encoding UTF8 | ConvertFrom-Json) }
  return $null
}

$rows = @()
$worstCls = $null; $worstClsValue = -1
$lastMobile = $null
foreach ($n in 1..$Runs) {
  Write-Host "Escritorio /en, pasada $n"
  $j = Invoke-Lh "/en" "desktop" "cls-desktop-$n"
  if ($j) {
    $cls = [double]$j.audits.'cumulative-layout-shift'.numericValue
    $lcp = [double]$j.audits.'largest-contentful-paint'.numericValue / 1000
    $rows += [pscustomobject]@{ Caso = "desktop /en"; Pasada = $n; CLS = [math]::Round($cls, 3); LCP_s = [math]::Round($lcp, 2) }
    if ($cls -gt $worstClsValue) { $worstClsValue = $cls; $worstCls = $j }
  }
}
foreach ($n in 1..$Runs) {
  Write-Host "Movil /en/projects/helpdesk-ai, pasada $n"
  $j = Invoke-Lh "/en/projects/helpdesk-ai" "mobile" "lcp-mobile-$n"
  if ($j) {
    $cls = [double]$j.audits.'cumulative-layout-shift'.numericValue
    $lcp = [double]$j.audits.'largest-contentful-paint'.numericValue / 1000
    $rows += [pscustomobject]@{ Caso = "mobile helpdesk"; Pasada = $n; CLS = [math]::Round($cls, 3); LCP_s = [math]::Round($lcp, 2) }
    $lastMobile = $j
  }
}

if ($server) { Stop-Process -Id $server.Id -Force -ErrorAction SilentlyContinue; Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue } }

Write-Host "`n== Resultados ==" -ForegroundColor Yellow
$rows | Format-Table -AutoSize
function Get-Median($values) { $v = @($values | Sort-Object); if ($v.Count -eq 0) { return $null }; $m = [int][math]::Floor($v.Count / 2); if ($v.Count % 2) { return $v[$m] } else { return [math]::Round(($v[$m - 1] + $v[$m]) / 2, 3) } }
foreach ($case in @("desktop /en", "mobile helpdesk")) {
  $set = @($rows | Where-Object { $_.Caso -eq $case })
  if ($set.Count -gt 0) { Write-Host ("Mediana {0}: CLS {1}  LCP {2} s  (n={3})" -f $case, (Get-Median ($set | ForEach-Object { $_.CLS })), (Get-Median ($set | ForEach-Object { $_.LCP_s })), $set.Count) -ForegroundColor Cyan }
}

function Show-Details($label, $audit) {
  Write-Host "`n-- $label --" -ForegroundColor Yellow
  if ($null -eq $audit -or $null -eq $audit.details) { Write-Host "(sin detalle)"; return }
  $text = $audit.details | ConvertTo-Json -Depth 8 -Compress
  if ($text.Length -gt 2500) { $text = $text.Substring(0, 2500) + "..." }
  Write-Host $text
}
if ($worstCls) { Show-Details "Elementos con layout shift (peor pasada de escritorio)" $worstCls.audits.'layout-shift-elements' }
if ($lastMobile) { Show-Details "Elemento LCP (movil, ficha HelpDesk AI)" $lastMobile.audits.'largest-contentful-paint-element' }
Write-Host "`nListo. JSON en docs/qa/baseline-raw/ (cls-desktop-*.json, lcp-mobile-*.json)." -ForegroundColor Green
