<#
.SYNOPSIS
    Script để chạy k6 performance tests

.DESCRIPTION
    Script tiện ích để chạy các scenarios k6 với options khác nhau

.PARAMETER Scenario
    Tên scenario: smoke, load, stress, spike, soak, breakpoint

.PARAMETER Environment
    Environment: staging, production

.PARAMETER OutputJson
    Export kết quả ra JSON

.PARAMETER OutputHtml
    Export kết quả ra HTML (cần k6-to-html)

.EXAMPLE
    .\run.ps1 -Scenario smoke
    .\run.ps1 -Scenario load -Environment production
    .\run.ps1 -Scenario stress -OutputJson
#>

param(
    [Parameter(Mandatory=$true)]
    [ValidateSet('smoke', 'load', 'stress', 'spike', 'soak', 'breakpoint')]
    [string]$Scenario,
    
    [Parameter(Mandatory=$false)]
    [ValidateSet('staging', 'production')]
    [string]$Environment = 'staging',
    
    [Parameter(Mandatory=$false)]
    [switch]$OutputJson,
    
    [Parameter(Mandatory=$false)]
    [switch]$OutputHtml
)

# Màu sắc console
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

function Write-Warning-Custom {
    param([string]$Message)
    Write-Host "[WARN] $Message" -ForegroundColor Yellow
}

function Write-Error-Custom {
    param([string]$Message)
    Write-Host "[ERROR] $Message" -ForegroundColor Red
}

# Script root
$ScriptRoot = Split-Path -Parent $PSScriptRoot
$ScenariosPath = Join-Path $ScriptRoot "scenarios"
$ResultsPath = Join-Path $ScriptRoot "results"
$EnvFile = Join-Path $ScriptRoot ".env"

Write-Header "k6 Performance Test Runner"

# Kiểm tra k6
Write-Info "Checking k6 installation..."
try {
    $k6Version = k6 version
    Write-Info "k6 found: $k6Version"
} catch {
    Write-Error-Custom "k6 not found. Please install k6 first."
    Write-Host "Install: choco install k6" -ForegroundColor Yellow
    exit 1
}

# Kiểm tra .env file
if (Test-Path $EnvFile) {
    Write-Info ".env file found"
    # Load .env (optional, k6 sẽ tự load)
} else {
    Write-Warning-Custom ".env file not found. Copy from env.example"
    Write-Host "Run: Copy-Item env.example .env" -ForegroundColor Yellow
}

# Tạo thư mục results
if (-not (Test-Path $ResultsPath)) {
    New-Item -ItemType Directory -Path $ResultsPath | Out-Null
    Write-Info "Created results directory"
}

# Tên file scenario
$ScenarioFile = Join-Path $ScenariosPath "$Scenario.js"

if (-not (Test-Path $ScenarioFile)) {
    Write-Error-Custom "Scenario file not found: $ScenarioFile"
    exit 1
}

Write-Info "Scenario: $Scenario"
Write-Info "Environment: $Environment"
Write-Info "File: $ScenarioFile"

# Build k6 command
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$k6Command = "k6 run"

# Environment variable
$env:ENVIRONMENT = $Environment

# Output options
if ($OutputJson) {
    $jsonFile = Join-Path $ResultsPath "${Scenario}_${timestamp}.json"
    $k6Command += " --out json=`"$jsonFile`""
    Write-Info "JSON output: $jsonFile"
}

# Add scenario file
$k6Command += " `"$ScenarioFile`""

# Chạy k6
Write-Header "Running k6 test..."
Write-Host $k6Command -ForegroundColor DarkGray
Write-Host ""

try {
    Invoke-Expression $k6Command
    $exitCode = $LASTEXITCODE
} catch {
    Write-Error-Custom "Failed to run k6: $_"
    exit 1
}

# Convert to HTML nếu cần
if ($OutputHtml -and $OutputJson) {
    Write-Info "Converting to HTML..."
    
    # Kiểm tra k6-to-html
    try {
        $null = Get-Command k6-to-html -ErrorAction Stop
        $htmlFile = Join-Path $ResultsPath "${Scenario}_${timestamp}.html"
        k6-to-html $jsonFile $htmlFile
        Write-Info "HTML report: $htmlFile"
    } catch {
        Write-Warning-Custom "k6-to-html not found. Install: npm install -g k6-to-html"
    }
}

# Summary
Write-Header "Test Summary"

if ($exitCode -eq 0) {
    Write-Info "✓ Test PASSED - All thresholds met"
} else {
    Write-Warning-Custom "✗ Test FAILED - Some thresholds not met"
}

if ($OutputJson) {
    Write-Info "Results saved to: $ResultsPath"
}

Write-Host "`nDone!`n" -ForegroundColor Green

exit $exitCode

