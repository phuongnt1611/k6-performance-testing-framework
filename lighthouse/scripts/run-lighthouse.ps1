<#
.SYNOPSIS
    Script để chạy Lighthouse tests

.DESCRIPTION
    Chạy Lighthouse nhiều lần và tính median

.PARAMETER Url
    URL để test

.PARAMETER Runs
    Số lần chạy (mặc định: 3)

.PARAMETER Preset
    desktop hoặc mobile (mặc định: desktop)

.EXAMPLE
    .\run-lighthouse.ps1 -Url https://example.com
    .\run-lighthouse.ps1 -Url https://example.com -Runs 5 -Preset mobile
#>

param(
    [Parameter(Mandatory=$true)]
    [string]$Url,
    
    [Parameter(Mandatory=$false)]
    [int]$Runs = 3,
    
    [Parameter(Mandatory=$false)]
    [ValidateSet('desktop', 'mobile')]
    [string]$Preset = 'desktop'
)

$ErrorActionPreference = 'Stop'

function Write-Header {
    param([string]$Message)
    Write-Host "`n$('='*60)" -ForegroundColor Cyan
    Write-Host $Message -ForegroundColor Cyan
    Write-Host "$('='*60)`n" -ForegroundColor Cyan
}

function Write-Info {
    param([string]$Message)
    Write-Host "[INFO] $Message" -ForegroundColor Green
}

# Script root
$ScriptRoot = Split-Path -Parent $PSScriptRoot
$ResultsPath = Join-Path $ScriptRoot "results"
$ConfigsPath = Join-Path $ScriptRoot "configs"
$BudgetsFile = Join-Path $ConfigsPath "budgets.json"

Write-Header "Lighthouse Performance Test Runner"

# Kiểm tra lighthouse
Write-Info "Checking Lighthouse installation..."
try {
    $lhVersion = lighthouse --version
    Write-Info "Lighthouse found: $lhVersion"
} catch {
    Write-Error "Lighthouse not found. Install: npm install -g lighthouse"
    exit 1
}

# Tạo thư mục results
if (-not (Test-Path $ResultsPath)) {
    New-Item -ItemType Directory -Path $ResultsPath | Out-Null
}

Write-Info "URL: $Url"
Write-Info "Preset: $Preset"
Write-Info "Runs: $Runs"

$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$scores = @()

# Chạy lighthouse nhiều lần
for ($i = 1; $i -le $Runs; $i++) {
    Write-Header "Run $i of $Runs"
    
    $outputFile = Join-Path $ResultsPath "${Preset}_run${i}_${timestamp}.json"
    
    $lhCommand = "lighthouse `"$Url`" " +
                 "--preset=$Preset " +
                 "--output=json " +
                 "--output-path=`"$outputFile`" " +
                 "--chrome-flags=`"--headless --no-sandbox`""
    
    if (Test-Path $BudgetsFile) {
        $lhCommand += " --budget-path=`"$BudgetsFile`""
    }
    
    Write-Host $lhCommand -ForegroundColor DarkGray
    
    try {
        Invoke-Expression $lhCommand
        
        # Parse score
        $result = Get-Content $outputFile | ConvertFrom-Json
        $score = $result.categories.performance.score * 100
        $scores += $score
        
        Write-Info "Performance Score: $score"
    } catch {
        Write-Error "Run $i failed: $_"
    }
    
    # Sleep giữa các run
    if ($i -lt $Runs) {
        Write-Host "Waiting 10 seconds before next run..." -ForegroundColor Yellow
        Start-Sleep -Seconds 10
    }
}

# Tính median
Write-Header "Summary"

$sorted = $scores | Sort-Object
$median = if ($sorted.Count % 2 -eq 0) {
    ($sorted[$sorted.Count/2 - 1] + $sorted[$sorted.Count/2]) / 2
} else {
    $sorted[[Math]::Floor($sorted.Count/2)]
}

Write-Info "Scores: $($scores -join ', ')"
Write-Info "Median: $median"
Write-Info "Min: $($sorted[0])"
Write-Info "Max: $($sorted[-1])"

if ($median -ge 90) {
    Write-Host "`n✓ PASSED - Median score >= 90" -ForegroundColor Green
    $exitCode = 0
} else {
    Write-Host "`n✗ FAILED - Median score < 90" -ForegroundColor Red
    $exitCode = 1
}

Write-Info "Results saved to: $ResultsPath"

# Generate HTML report từ median run
$medianIndex = $scores.IndexOf($median) + 1
$medianJsonFile = Join-Path $ResultsPath "${Preset}_run${medianIndex}_${timestamp}.json"
$htmlFile = Join-Path $ResultsPath "${Preset}_median_${timestamp}.html"

Write-Info "Generating HTML report from median run..."
lighthouse --output=html --output-path="$htmlFile" "$Url" --preset=$Preset --chrome-flags="--headless --no-sandbox" | Out-Null

Write-Host "`nDone!`n" -ForegroundColor Green

exit $exitCode

