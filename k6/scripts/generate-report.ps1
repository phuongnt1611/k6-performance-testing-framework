<#
.SYNOPSIS
    Generate reports from k6 test results

.DESCRIPTION
    Script tự động generate reports từ k6 test results:
    - HTML report (k6-reporter)
    - Allure report
    - CSV consolidation
    - Summary report

.PARAMETER InputJson
    Path to k6 JSON output file

.PARAMETER ReportType
    Type of report to generate: html, allure, csv, all (default: all)

.PARAMETER OutputDir
    Output directory for reports (default: reports/)

.PARAMETER Open
    Open generated report in browser

.EXAMPLE
    .\generate-report.ps1 -InputJson reports/json/smoke_latest.json
    
.EXAMPLE
    .\generate-report.ps1 -InputJson reports/json/load_*.json -ReportType html -Open

.EXAMPLE
    .\generate-report.ps1 -ReportType allure -Open
#>

param(
    [string]$InputJson = "",
    [ValidateSet('html', 'allure', 'csv', 'all')]
    [string]$ReportType = 'all',
    [string]$OutputDir = "reports",
    [switch]$Open
)

# Colors
$ErrorColor = "Red"
$SuccessColor = "Green"
$InfoColor = "Cyan"
$WarningColor = "Yellow"

function Write-ColorOutput {
    param([string]$Message, [string]$Color = "White")
    Write-Host $Message -ForegroundColor $Color
}

function Test-Command {
    param([string]$Command)
    $null = Get-Command $Command -ErrorAction SilentlyContinue
    return $?
}

function Generate-HtmlReport {
    param([string]$JsonFile)
    
    Write-ColorOutput "`n🔨 Generating HTML Report..." -Color $InfoColor
    
    # Check if k6-reporter is installed
    if (-not (Test-Command "k6-reporter")) {
        Write-ColorOutput "⚠️  k6-reporter not found. Installing..." -Color $WarningColor
        npm install -g k6-reporter
    }
    
    # Get filename without extension
    $baseName = [System.IO.Path]::GetFileNameWithoutExtension($JsonFile)
    $htmlFile = Join-Path $OutputDir "html\$baseName.html"
    
    # Create output directory
    $htmlDir = Split-Path -Parent $htmlFile
    if (-not (Test-Path $htmlDir)) {
        New-Item -ItemType Directory -Path $htmlDir -Force | Out-Null
    }
    
    # Generate HTML report
    try {
        k6-reporter $JsonFile --output $htmlFile
        
        if (Test-Path $htmlFile) {
            Write-ColorOutput "✅ HTML report generated: $htmlFile" -Color $SuccessColor
            
            if ($Open) {
                Write-ColorOutput "🌐 Opening report in browser..." -Color $InfoColor
                Start-Process $htmlFile
            }
            
            return $true
        }
    }
    catch {
        Write-ColorOutput "❌ Failed to generate HTML report: $_" -Color $ErrorColor
        return $false
    }
}

function Generate-AllureReport {
    Write-ColorOutput "`n🔨 Generating Allure Report..." -Color $InfoColor
    
    # Check if allure is installed
    if (-not (Test-Command "allure")) {
        Write-ColorOutput "⚠️  Allure not found. Installing..." -Color $WarningColor
        npm install -g allure-commandline
    }
    
    $resultsDir = Join-Path $OutputDir "allure-results"
    $reportDir = Join-Path $OutputDir "allure-report"
    
    # Check if results directory exists and has files
    if (-not (Test-Path $resultsDir)) {
        Write-ColorOutput "⚠️  Allure results directory not found: $resultsDir" -Color $WarningColor
        return $false
    }
    
    $resultFiles = Get-ChildItem -Path $resultsDir -Filter "*.json" -ErrorAction SilentlyContinue
    if ($resultFiles.Count -eq 0) {
        Write-ColorOutput "⚠️  No Allure result files found in: $resultsDir" -Color $WarningColor
        Write-ColorOutput "💡 Tip: Run test with Allure reporter enabled to generate results" -Color $InfoColor
        return $false
    }
    
    # Generate Allure report
    try {
        Write-ColorOutput "📊 Generating Allure report from results..." -Color $InfoColor
        allure generate $resultsDir -o $reportDir --clean
        
        if (Test-Path $reportDir) {
            Write-ColorOutput "✅ Allure report generated: $reportDir" -Color $SuccessColor
            
            if ($Open) {
                Write-ColorOutput "🌐 Opening Allure report..." -Color $InfoColor
                allure open $reportDir
            }
            
            return $true
        }
    }
    catch {
        Write-ColorOutput "❌ Failed to generate Allure report: $_" -Color $ErrorColor
        return $false
    }
}

function Generate-CsvSummary {
    Write-ColorOutput "`n🔨 Consolidating CSV Reports..." -Color $InfoColor
    
    $csvDir = Join-Path $OutputDir "csv"
    
    if (-not (Test-Path $csvDir)) {
        Write-ColorOutput "⚠️  CSV directory not found: $csvDir" -Color $WarningColor
        return $false
    }
    
    $csvFiles = Get-ChildItem -Path $csvDir -Filter "*.csv" -ErrorAction SilentlyContinue
    
    if ($csvFiles.Count -eq 0) {
        Write-ColorOutput "⚠️  No CSV files found in: $csvDir" -Color $WarningColor
        return $false
    }
    
    Write-ColorOutput "📊 Found $($csvFiles.Count) CSV files:" -Color $InfoColor
    foreach ($file in $csvFiles) {
        Write-ColorOutput "  - $($file.Name)" -Color "Gray"
    }
    
    # Generate summary CSV with latest metrics from all tests
    $summaryFile = Join-Path $csvDir "consolidated_summary.csv"
    
    try {
        # Simple consolidation: list all CSV files with metadata
        $summary = @()
        $summary += "filename,created,size_kb,rows"
        
        foreach ($file in $csvFiles) {
            $rows = (Get-Content $file).Count - 1 # Subtract header
            $sizeKb = [math]::Round($file.Length / 1KB, 2)
            $created = $file.LastWriteTime.ToString("yyyy-MM-dd HH:mm:ss")
            
            $summary += "$($file.Name),$created,$sizeKb,$rows"
        }
        
        $summary | Out-File -FilePath $summaryFile -Encoding UTF8
        
        Write-ColorOutput "✅ CSV summary generated: $summaryFile" -Color $SuccessColor
        
        if ($Open) {
            Write-ColorOutput "📊 Opening CSV summary..." -Color $InfoColor
            Start-Process $summaryFile
        }
        
        return $true
    }
    catch {
        Write-ColorOutput "❌ Failed to generate CSV summary: $_" -Color $ErrorColor
        return $false
    }
}

function Generate-TextSummary {
    param([string]$JsonFile)
    
    Write-ColorOutput "`n📋 Generating Text Summary..." -Color $InfoColor
    
    if (-not (Test-Path $JsonFile)) {
        Write-ColorOutput "⚠️  JSON file not found: $JsonFile" -Color $WarningColor
        return $false
    }
    
    try {
        $data = Get-Content $JsonFile -Raw | ConvertFrom-Json
        
        $baseName = [System.IO.Path]::GetFileNameWithoutExtension($JsonFile)
        $summaryFile = Join-Path $OutputDir "summary_$baseName.txt"
        
        $summary = @"
========================================
  K6 PERFORMANCE TEST SUMMARY
========================================

Test Name: $baseName
Generated: $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")

----------------------------------------
  KEY METRICS
----------------------------------------

Virtual Users:
  Max VUs: $($data.metrics.vus.max)
  Min VUs: $($data.metrics.vus.min)

HTTP Requests:
  Total: $($data.metrics.http_reqs.count)
  Rate: $([math]::Round($data.metrics.http_reqs.rate, 2)) req/s

HTTP Duration:
  Average: $([math]::Round($data.metrics.http_req_duration.avg, 2)) ms
  Median: $([math]::Round($data.metrics.http_req_duration.med, 2)) ms
  p90: $([math]::Round($data.metrics.http_req_duration.'p(90)', 2)) ms
  p95: $([math]::Round($data.metrics.http_req_duration.'p(95)', 2)) ms
  p99: $([math]::Round($data.metrics.http_req_duration.'p(99)', 2)) ms
  Min: $([math]::Round($data.metrics.http_req_duration.min, 2)) ms
  Max: $([math]::Round($data.metrics.http_req_duration.max, 2)) ms

HTTP Errors:
  Failed: $([math]::Round($data.metrics.http_req_failed.rate * 100, 2))%

Data Transfer:
  Sent: $([math]::Round($data.metrics.data_sent.count / 1MB, 2)) MB
  Received: $([math]::Round($data.metrics.data_received.count / 1MB, 2)) MB

----------------------------------------
  TEST DURATION
----------------------------------------

Total Duration: $([math]::Round($data.state.testRunDurationMs / 1000, 2)) seconds

========================================
"@
        
        $summary | Out-File -FilePath $summaryFile -Encoding UTF8
        
        Write-ColorOutput "✅ Text summary generated: $summaryFile" -Color $SuccessColor
        Write-ColorOutput "`n$summary" -Color "Gray"
        
        return $true
    }
    catch {
        Write-ColorOutput "❌ Failed to generate text summary: $_" -Color $ErrorColor
        return $false
    }
}

# Main execution
Write-ColorOutput "`n========================================" -Color $InfoColor
Write-ColorOutput "  K6 REPORT GENERATOR" -Color $InfoColor
Write-ColorOutput "========================================`n" -Color $InfoColor

# Change to k6 directory
$scriptDir = Split-Path -Parent $PSCommandPath
Set-Location (Split-Path -Parent $scriptDir)

$success = $false

# If InputJson specified, process that file
if ($InputJson -ne "") {
    if (-not (Test-Path $InputJson)) {
        Write-ColorOutput "❌ Input file not found: $InputJson" -Color $ErrorColor
        exit 1
    }
    
    Write-ColorOutput "📄 Input: $InputJson" -Color $InfoColor
    Write-ColorOutput "📊 Report Type: $ReportType" -Color $InfoColor
    Write-ColorOutput "📁 Output Dir: $OutputDir`n" -Color $InfoColor
    
    # Generate reports based on type
    if ($ReportType -eq 'html' -or $ReportType -eq 'all') {
        $success = Generate-HtmlReport -JsonFile $InputJson
        $success = Generate-TextSummary -JsonFile $InputJson -or $success
    }
    
    if ($ReportType -eq 'csv' -or $ReportType -eq 'all') {
        $success = Generate-CsvSummary -or $success
    }
}

# Always try to generate Allure if requested
if ($ReportType -eq 'allure' -or $ReportType -eq 'all') {
    $success = Generate-AllureReport -or $success
}

# If no input specified and not Allure, try to find latest JSON
if ($InputJson -eq "" -and $ReportType -ne 'allure') {
    Write-ColorOutput "🔍 Searching for latest JSON report..." -Color $InfoColor
    
    $jsonDir = Join-Path $OutputDir "json"
    if (Test-Path $jsonDir) {
        $latestJson = Get-ChildItem -Path $jsonDir -Filter "*.json" | 
                      Sort-Object LastWriteTime -Descending | 
                      Select-Object -First 1
        
        if ($latestJson) {
            Write-ColorOutput "✅ Found: $($latestJson.Name)" -Color $SuccessColor
            
            if ($ReportType -eq 'html' -or $ReportType -eq 'all') {
                $success = Generate-HtmlReport -JsonFile $latestJson.FullName
                $success = Generate-TextSummary -JsonFile $latestJson.FullName -or $success
            }
            
            if ($ReportType -eq 'csv' -or $ReportType -eq 'all') {
                $success = Generate-CsvSummary -or $success
            }
        }
        else {
            Write-ColorOutput "⚠️  No JSON reports found in $jsonDir" -Color $WarningColor
        }
    }
}

# Final status
Write-ColorOutput "`n========================================" -Color $InfoColor
if ($success) {
    Write-ColorOutput "✅ Report generation completed!" -Color $SuccessColor
    Write-ColorOutput "📁 Reports location: $OutputDir" -Color $InfoColor
}
else {
    Write-ColorOutput "⚠️  No reports were generated" -Color $WarningColor
    Write-ColorOutput "💡 Make sure to run a k6 test first" -Color $InfoColor
}
Write-ColorOutput "========================================`n" -Color $InfoColor

exit ($success ? 0 : 1)

