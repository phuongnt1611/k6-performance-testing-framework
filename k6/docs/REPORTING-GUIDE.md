# Reporting Guide

Hướng dẫn chi tiết về reporting trong k6 Performance Testing Framework.

## 📊 Tổng quan

Framework hỗ trợ nhiều loại report:

| Report Type | Purpose | Format | Usage |
|-------------|---------|--------|-------|
| **Console** | Real-time monitoring | Text | Default output |
| **JSON** | Raw data, integration | JSON | Machine-readable |
| **HTML** | Visual report | HTML | Human-readable |
| **CSV** | Data analysis | CSV | Excel, Python, R |
| **Allure** | Professional report | HTML | Enterprise reporting |

## 📁 Cấu trúc Folders

```
k6/
├── reports/              # Formatted reports
│   ├── json/            # JSON reports
│   ├── html/            # HTML reports
│   ├── csv/             # CSV summary reports
│   └── allure-results/  # Allure test results
│
└── outputs/             # Raw outputs
    ├── csv/             # CSV data exports
    ├── logs/            # Execution logs
    └── raw/             # Raw k6 output
```

## 🎯 Quick Start

### 1. Console Output (Default)

```powershell
# Run test - output to console
k6 run scenarios/smoke.js
```

**Output:**
```
     ✓ http_req_duration..............: avg=234ms  p95=456ms
     ✓ http_req_failed................: 0.50%
     ✓ http_reqs......................: 1234 (20.5/s)
```

### 2. JSON Output

```powershell
# Save JSON report
k6 run --out json=reports/json/smoke.json scenarios/smoke.js

# Or use handleSummary (auto-enabled in scenarios)
k6 run scenarios/smoke.js
# → Auto saves to reports/json/summary_smoke_latest.json
```

### 3. HTML Report

#### Cách 1: Sử dụng script
```powershell
# Run test first
k6 run scenarios/smoke.js

# Generate HTML report
.\scripts\generate-report.ps1 -ReportType html -Open
```

#### Cách 2: Sử dụng npm script
```powershell
npm run report:html
```

#### Cách 3: Manual
```powershell
k6-reporter reports/json/smoke.json --output reports/html/smoke.html
Start-Process reports/html/smoke.html
```

### 4. CSV Export

#### Auto-export (đã enable trong scenarios)
```powershell
# Run test - CSV auto-generated
k6 run scenarios/smoke.js

# Check outputs
ls reports/csv/
# → summary_smoke.csv
# → http_metrics_smoke.csv
# → checks_smoke.csv
# → thresholds_smoke.csv
```

#### Time-series CSV (for detailed analysis)
```powershell
# Export full time-series data
k6 run --out csv=outputs/csv/smoke_timeseries.csv scenarios/smoke.js

# Analyze with Excel/Python
```

### 5. Allure Report

#### Setup (one-time)
```powershell
# Install Allure
npm install -g allure-commandline

# Or via Chocolatey
choco install allure
```

#### Generate Report
```powershell
# Run test (Allure results auto-generated if enabled in config)
k6 run scenarios/smoke.js

# Generate Allure report
npm run allure:generate

# Open report
npm run allure:open
```

#### Or use script
```powershell
.\scripts\generate-report.ps1 -ReportType allure -Open
```

### 6. All Reports at Once

```powershell
# Run test
k6 run scenarios/smoke.js

# Generate all reports
.\scripts\generate-report.ps1 -ReportType all -Open
```

## 🔧 Configuration

### Enable/Disable Reports per Environment

Edit `config/{env}.env.json`:

```json
{
  "reporting": {
    "console": true,   // ✅ Always on
    "json": true,      // ✅ Enable JSON
    "html": true,      // ✅ Enable HTML
    "csv": true,       // ✅ Enable CSV
    "allure": true     // ✅ Enable Allure (staging/prod only)
  }
}
```

### Example: Dev environment
```json
{
  "reporting": {
    "console": true,
    "json": true,
    "html": false,    // ❌ Disable HTML in dev
    "csv": false,     // ❌ Disable CSV in dev
    "allure": false   // ❌ Disable Allure in dev
  }
}
```

## 📊 Report Types Deep Dive

### JSON Report

**Location:** `reports/json/`

**Structure:**
```json
{
  "metrics": {
    "http_req_duration": {
      "avg": 234.5,
      "min": 100,
      "max": 500,
      "p(95)": 450,
      "p(99)": 480
    },
    "http_req_failed": {
      "rate": 0.005
    }
  },
  "root_group": { ... },
  "state": { ... }
}
```

**Use cases:**
- ✅ Machine parsing
- ✅ CI/CD integration
- ✅ Baseline comparison
- ✅ Trend analysis

### HTML Report

**Location:** `reports/html/`

**Features:**
- 📊 Visual charts
- 📈 Metrics tables
- ✅ Pass/fail status
- 🎨 Professional styling

**Best for:**
- 👥 Sharing with team
- 📧 Email reports
- 📊 Stakeholder presentations

### CSV Export

**Location:** `reports/csv/` and `outputs/csv/`

**Files generated:**
1. `summary_*.csv` - Key metrics summary
2. `http_metrics_*.csv` - Detailed HTTP metrics
3. `checks_*.csv` - Check results
4. `thresholds_*.csv` - Threshold pass/fail

**Example: summary_smoke.csv**
```csv
timestamp,metric,value,unit
2024-01-15T10:30:00Z,http_req_duration_p95,456.2,ms
2024-01-15T10:30:00Z,http_req_failed_rate,0.50,percent
2024-01-15T10:30:00Z,http_reqs_rate,20.5,per_second
```

**Use cases:**
- 📊 Excel analysis
- 🐍 Python/Pandas analysis
- 📈 R analysis
- 📉 Grafana import
- 🔍 Custom visualization

### Allure Report

**Location:** `reports/allure-report/`

**Features:**
- ✨ Professional UI
- 📊 Test suites & cases
- 📈 Trend charts (history)
- 🎯 Test categorization
- 📎 Attachments support
- 🏷️ Tags & labels

**Test Cases:**
1. **Performance Metrics** - Key performance indicators
2. **Thresholds** - Threshold validations
3. **Checks** - Check pass/fail

**Best for:**
- 🏢 Enterprise reporting
- 📊 Executive dashboards
- 📈 Historical trends
- 🎯 Test management integration

## 🚀 Advanced Usage

### 1. Compare Reports (Baseline vs Current)

```powershell
# Save baseline
Copy-Item reports/json/summary_load_latest.json reports/baseline_load.json

# Run new test
k6 run scenarios/load.js

# Compare
.\scripts\compare-reports.ps1 `
  -Baseline reports/baseline_load.json `
  -Current reports/json/summary_load_latest.json
```

**Output:**
```
Metric               Baseline  Current  Diff    Status
http_req_duration_p95  450ms    420ms   -6.7%   ✅ IMPROVED
http_req_failed_rate   0.8%     1.2%    +50%    ❌ REGRESSION
http_reqs_rate         45 RPS   48 RPS  +6.7%   ✅ IMPROVED
```

### 2. Aggregate Multiple Tests

```powershell
# Run multiple tests
k6 run scenarios/smoke.js
k6 run scenarios/load.js
k6 run scenarios/stress.js

# Consolidate CSV
.\scripts\generate-report.ps1 -ReportType csv
# → reports/csv/consolidated_summary.csv
```

### 3. Time-series Analysis with Python

```python
import pandas as pd
import matplotlib.pyplot as plt

# Load CSV
df = pd.read_csv('outputs/csv/load_timeseries.csv')

# Filter HTTP duration
duration_df = df[df['metric_name'] == 'http_req_duration']

# Plot over time
duration_df.plot(x='timestamp', y='value', 
                 title='HTTP Duration Over Time',
                 ylabel='Duration (ms)')
plt.show()

# Calculate statistics
print(duration_df['value'].describe())
```

### 4. CI/CD Integration

#### GitHub Actions
```yaml
- name: Run k6 test
  run: k6 run scenarios/smoke.js

- name: Generate reports
  run: |
    npm run allure:generate
    npm run report:html

- name: Upload artifacts
  uses: actions/upload-artifact@v3
  with:
    name: performance-reports
    path: |
      k6/reports/**/*
      k6/outputs/**/*
```

#### Azure Pipelines
```yaml
- script: k6 run scenarios/smoke.js
  displayName: 'Run k6 test'

- script: |
    npm run allure:generate
    npm run report:html
  displayName: 'Generate reports'

- task: PublishBuildArtifacts@1
  inputs:
    PathtoPublish: 'k6/reports'
    ArtifactName: 'performance-reports'
```

### 5. Custom Report Templates

Tạo custom HTML template:

```javascript
// In handleSummary()
export function handleSummary(data) {
  return {
    'reports/html/custom_report.html': createCustomHtml(data)
  };
}

function createCustomHtml(data) {
  return `
    <!DOCTYPE html>
    <html>
    <head><title>Custom Report</title></head>
    <body>
      <h1>Performance Test Results</h1>
      <p>p95: ${data.metrics.http_req_duration['p(95)']} ms</p>
      <!-- Custom visualization -->
    </body>
    </html>
  `;
}
```

## 🎨 Best Practices

### 1. Report Naming Convention

```
{scenario}_{timestamp}.{ext}

Examples:
- smoke_2024-01-15_10-30-00.json
- load_2024-01-15_14-00-00.html
- stress_2024-01-15_16-30-00.csv
```

### 2. Report Retention

**Local development:**
- Keep last 7 days
- Auto-cleanup old reports

**CI/CD:**
- Upload as artifacts
- Retain 30 days

**Baseline:**
- Save permanently
- Version control (optional)

### 3. Report Comparison

Always compare with baseline:
- ✅ Before/after optimization
- ✅ Before/after deploy
- ✅ Weekly trend analysis

### 4. Report Distribution

**Internal team:**
- Share HTML reports
- Share Allure report URL

**Stakeholders:**
- Share HTML summary
- Share key metrics screenshot
- Share text summary

**Developers:**
- Share JSON for investigation
- Share CSV for deep analysis

## 📦 Report Cleanup

### Manual cleanup
```powershell
# Clean all reports
npm run report:clean

# Clean specific type
Remove-Item -Recurse reports/html/*
Remove-Item -Recurse outputs/csv/*
```

### Auto-cleanup old reports
```powershell
# Keep last 7 days
Get-ChildItem reports/ -Recurse -File | 
  Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-7) } | 
  Remove-Item -Force
```

## 🔍 Troubleshooting

### Issue: No reports generated

**Check:**
1. Test ran successfully?
2. `handleSummary()` defined in scenario?
3. Output directory exists?
4. Permissions OK?

### Issue: Allure report empty

**Check:**
1. Allure results directory has JSON files?
2. Test generated Allure data?
3. `allure` command installed?

### Issue: CSV export not working

**Check:**
1. `csvExporter.js` imported?
2. `exportToCSV()` called in `handleSummary()`?
3. Test name set correctly?

### Issue: HTML report broken

**Check:**
1. `k6-reporter` installed?
2. JSON report valid?
3. Output path writable?

## 📚 References

- [k6 Results Output](https://k6.io/docs/results-output/)
- [k6 handleSummary()](https://k6.io/docs/results-output/end-of-test/custom-summary/)
- [Allure Documentation](https://docs.qameta.io/allure/)
- [k6-reporter](https://github.com/benc-uk/k6-reporter)

