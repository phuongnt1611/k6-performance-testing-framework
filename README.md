# k6 Performance Testing Framework

API and E2E performance testing framework for Verifeyo using k6.

## ✨ What's New (v1.1.0)

- 🆕 **Multi-Environment Config**: JSON config files cho dev, staging, prod
- 🆕 **Advanced Reporting**: HTML, CSV, Allure reports tự động
- 🆕 **CSV Export**: Auto-export metrics ra CSV format để analysis
- 🆕 **Allure Integration**: Enterprise-grade test reports
- 🆕 **Report Generator Script**: Tự động generate all report types
- 🆕 **Enhanced Documentation**: Reporting guide chi tiết

👉 Xem [CHANGELOG.md](CHANGELOG.md) để biết thêm chi tiết.

## Directory Structure

```
k6/
├── config/                     # 🆕 Multi-environment configurations
│   ├── dev.env.json           # Development config
│   ├── staging.env.json       # Staging config
│   ├── prod.env.json          # Production config
│   └── README.md              # Config documentation
│
├── data/                       # Test data
│   ├── payloads/              # JSON payloads for requests
│   │   ├── upload.sample.json
│   │   └── verify.sample.json
│   └── users.sample.csv       # User data (if needed)
│
├── libs/                       # Shared libraries (reusable)
│   ├── env.js                 # Environment variables management
│   ├── httpClient.js          # HTTP client with authentication
│   ├── checks.js              # Reusable checks
│   ├── metrics.js             # Custom metrics (Trend, Counter, Rate)
│   ├── configLoader.js        # 🆕 Config loader & validator
│   ├── csvExporter.js         # 🆕 CSV export functionality
│   └── allureReporter.js      # 🆕 Allure report generator
│
├── options/                    # Test options configuration
│   ├── thresholds.js          # Thresholds by environment
│   └── common.js              # Common options builder function
│
├── tests/                      # Test cases
│   ├── api/                   # API endpoint tests
│   │   ├── uploadJob.post.js  # POST create upload job
│   │   ├── jobStatus.get.js   # GET job status
│   │   └── verify.post.js     # POST verify on-chain
│   └── e2e/                   # End-to-end flows
│       └── pipeline.e2e.js    # Full pipeline test
│
├── scenarios/                  # Different load scenarios
│   ├── smoke.js               # Smoke test (1-2 VU, 5 min)
│   ├── load.js                # Load test (10 CCU, 15 min)
│   ├── stress.js              # Stress test (100 CCU, 20 min)
│   ├── spike.js               # Spike test (10→100→10, 10 min)
│   ├── soak.js                # Soak test (100 CCU, 1h+)
│   └── breakpoint.js          # Breakpoint (ramp until fail)
│
├── reports/                    # 🆕 Generated reports (git ignored)
│   ├── json/                  # JSON reports
│   ├── html/                  # HTML reports
│   ├── csv/                   # CSV summary reports
│   └── allure-results/        # Allure test results
│
├── outputs/                    # 🆕 Raw outputs (git ignored)
│   ├── csv/                   # CSV data exports
│   ├── logs/                  # Test execution logs
│   └── raw/                   # Raw k6 outputs
│
├── scripts/                    # Utility scripts
│   ├── run.ps1                # PowerShell script to run scenarios
│   └── generate-report.ps1    # 🆕 Generate reports (HTML, Allure, CSV)
│
├── docker/                     # Docker setup
│   └── docker-compose.yml     # Compose with Grafana/InfluxDB
│
├── ci/                         # CI/CD configs
│   ├── github-actions.yml     # GitHub Actions workflow
│   └── azure-pipelines.yml    # Azure Pipelines config
│
├── docs/                       # 🆕 Documentation
│   └── REPORTING-GUIDE.md     # Complete reporting guide
│
├── .env.example               # Environment variables template
├── .gitignore
├── allure.config.js           # 🆕 Allure configuration
├── CHANGELOG.md               # 🆕 Change history
└── README.md                  # This file
```

## Installation

### k6
```powershell
# Windows (Chocolatey)
choco install k6

# Windows (Scoop)
scoop install k6

# Or download binary:
# https://k6.io/docs/getting-started/installation/
```

Verify:
```powershell
k6 version
```

## Configuration

Framework hỗ trợ 2 cách config:

### 🆕 Cách 1: JSON Config Files (Recommended)

Multi-environment configuration với JSON files:

```powershell
# Config files đã sẵn sàng
config/
├── dev.env.json      # Development
├── staging.env.json  # Staging (default)
└── prod.env.json     # Production
```

**Usage:**
```powershell
# Set environment
$env:ENVIRONMENT = "staging"

# Run test (auto-load staging.env.json)
k6 run scenarios/smoke.js
```

**Override từ command line:**
```powershell
# Override specific values
$env:API_URL = "https://custom-api.com"
$env:TOKEN = "custom_token"
k6 run scenarios/smoke.js
```

**Edit config file:**
```json
{
  "environment": "staging",
  "api": {
    "baseUrl": "https://staging-api.verifeyo.com",
    "timeout": "30s"
  },
  "auth": {
    "token": "your_staging_token_here"
  },
  "thresholds": {
    "http_req_duration": {
      "p95": 500,
      "p99": 1000
    }
  }
}
```

👉 Xem chi tiết: [config/README.md](config/README.md)

### Cách 2: .env File (Legacy)

```powershell
# 1. Create .env file
Copy-Item .env.example .env

# 2. Edit .env
# API Configuration
API_URL=https://staging-api.verifeyo.com
TOKEN=your_bearer_token_here

# Test Configuration
ENVIRONMENT=staging
THINK_TIME=1

# Thresholds (optional override)
P95_THRESHOLD=500
P99_THRESHOLD=1000
ERROR_RATE_THRESHOLD=0.01
```

### 3. Update endpoints in tests/api/*
Open `tests/api/*.js` files and adjust paths/payloads for your API.

## Usage

### Manual Testing

#### 1. Smoke Test (5 minutes)
```powershell
k6 run scenarios/smoke.js
```
- Purpose: Quick check, detect critical errors
- Load: 1-2 VUs
- When: After each deploy, before larger tests

#### 2. Load Test (15 minutes)
```powershell
k6 run scenarios/load.js
```
- Purpose: Normal load according to volumetrics (10 CCU)
- Load: Ramp-up to 10 VUs, hold for 5 minutes
- When: Check performance at real load

#### 3. Stress Test (20 minutes)
```powershell
k6 run scenarios/stress.js
```
- Purpose: MVP benchmark 100 CCU
- Load: Ramp up to 100 VUs, hold for 10 minutes
- When: Check MVP requirements

#### 4. Spike Test (10 minutes)
```powershell
k6 run scenarios/spike.js
```
- Purpose: Check system when load spikes suddenly
- Load: 10 → 100 → 10 VUs
- When: Check auto-scaling, rate limiting

#### 5. Soak Test (1 hour+)
```powershell
k6 run scenarios/soak.js
```
- Purpose: Detect memory leak, degradation
- Load: 100 VUs stable for 1h
- When: Before release, after major optimization

#### 6. Breakpoint Test
```powershell
k6 run scenarios/breakpoint.js
```
- Purpose: Find breaking point, bottleneck components
- Load: Ramp up until failure
- When: Capacity planning, find bottlenecks

### Run with utility script

```powershell
# Run scenario by name
.\scripts\run.ps1 -Scenario smoke
.\scripts\run.ps1 -Scenario load
.\scripts\run.ps1 -Scenario stress

# Run with different environment
.\scripts\run.ps1 -Scenario smoke -Environment production

# Run with JSON output
.\scripts\run.ps1 -Scenario load -OutputJson
```

### Run with Docker

```powershell
# Build and run
docker compose -f docker/docker-compose.yml run --rm k6 run /work/scenarios/smoke.js

# With environment variables
docker compose -f docker/docker-compose.yml run --rm \
  -e API_URL=https://api.com \
  -e TOKEN=xyz \
  k6 run /work/scenarios/load.js
```

### Automation Testing (CI/CD)

#### GitHub Actions
Copy `ci/github-actions.yml` to `.github/workflows/k6-performance.yml`

```yaml
# Trigger: manual or schedule
on:
  workflow_dispatch:
  schedule:
    - cron: '0 2 * * *'  # 2 AM daily
```

#### Azure Pipelines
Copy `ci/azure-pipelines.yml` to your pipeline or create new.

Run:
```powershell
# Create pipeline from YAML
az pipelines create --name "Performance Testing" --yml-path ci/azure-pipelines.yml
```

#### Run in Docker CI
```bash
# Example: GitLab CI / Jenkins
docker run --rm -v $(pwd):/work grafana/k6:latest run /work/scenarios/smoke.js
```

## Thresholds and Acceptance Criteria

### API Performance
- **p95 latency** ≤ 500ms
- **p99 latency** ≤ 1000ms
- **Error rate** ≤ 1%
- **HTTP failures** ≤ 1%

### E2E Pipeline
- **E2E latency median** ≤ 10s (depends on IPFS/Polygon)
- **E2E latency p95** ≤ 30s

### System Stability (Soak)
- No latency increase over time
- No memory leak (monitor App Insights)
- Stable error rate

## Test Case Structure

### API Tests (`tests/api/`)
Each file tests a specific endpoint:

```javascript
// tests/api/example.post.js
import { client } from '../../libs/httpClient.js';
import { apiChecks } from '../../libs/checks.js';

export function testCreateJob(payload) {
  const res = client.post('/upload-jobs', payload);
  apiChecks(res, 201);
  return res.json();
}
```

### E2E Tests (`tests/e2e/`)
Combine multiple APIs according to real flow:

```javascript
// tests/e2e/pipeline.e2e.js
import { testCreateJob } from '../api/uploadJob.post.js';
import { testGetJobStatus } from '../api/jobStatus.get.js';
import { e2ePipelineLatency } from '../../libs/metrics.js';

export default function() {
  const start = Date.now();
  
  // 1. Create job
  const job = testCreateJob({ videoUrl: '...' });
  
  // 2. Poll status
  let status = '';
  while (status !== 'Committed') {
    status = testGetJobStatus(job.id);
    sleep(2);
  }
  
  // 3. Record E2E latency
  e2ePipelineLatency.add(Date.now() - start);
}
```

### Scenarios (`scenarios/`)
Define options and executor:

```javascript
// scenarios/load.js
import { buildOptions } from '../options/common.js';

export const options = buildOptions({
  stages: [
    { duration: '2m', target: 10 },
    { duration: '5m', target: 10 },
    { duration: '2m', target: 0 },
  ],
});

export { default } from '../tests/e2e/pipeline.e2e.js';
```

## Custom Metrics

Define in `libs/metrics.js`:

```javascript
import { Trend, Counter, Rate } from 'k6/metrics';

export const e2ePipelineLatency = new Trend('e2e_pipeline_latency_ms');
export const jobCreatedCount = new Counter('jobs_created');
export const verifySuccessRate = new Rate('verify_success_rate');
```

Use in test:
```javascript
import { e2ePipelineLatency } from '../../libs/metrics.js';

e2ePipelineLatency.add(latencyMs);
```

## 🆕 Output and Reports

Framework hỗ trợ nhiều loại reports:

### Quick Start - Auto Reports

```powershell
# 1. Run test (reports tự động generate)
k6 run scenarios/smoke.js

# 2. View reports
ls reports/json/          # JSON reports
ls reports/csv/           # CSV exports
ls reports/allure-results/  # Allure results

# 3. Generate HTML & Allure reports
.\scripts\generate-report.ps1 -ReportType all -Open
```

### Report Types

| Type | Location | Purpose | Command |
|------|----------|---------|---------|
| **Console** | stdout | Real-time | Default |
| **JSON** | `reports/json/` | Data integration | Auto-enabled |
| **HTML** | `reports/html/` | Visual report | `generate-report.ps1` |
| **CSV** | `reports/csv/` | Data analysis | Auto-enabled |
| **Allure** | `reports/allure-report/` | Enterprise report | `npm run allure:generate` |

### 1. Console Output (Default)
```powershell
k6 run scenarios/smoke.js

# Output:
     ✓ http_req_duration..............: avg=234ms  p95=456ms
     ✓ http_req_failed................: 0.50%
     ✓ http_reqs......................: 1234 (20.5/s)
```

### 2. JSON Reports (Auto-enabled)
```powershell
# Run test - JSON auto-saved
k6 run scenarios/smoke.js
# → reports/json/summary_smoke_latest.json

# View JSON
cat reports/json/summary_smoke_latest.json | jq '.metrics'
```

### 3. HTML Reports
```powershell
# Generate HTML from latest test
.\scripts\generate-report.ps1 -ReportType html -Open

# Or from specific JSON
.\scripts\generate-report.ps1 -InputJson reports/json/smoke.json -ReportType html

# Or via npm
npm run report:html
```

### 4. CSV Exports (Auto-enabled)
```powershell
# Run test - CSV auto-generated
k6 run scenarios/smoke.js

# Check CSV files
ls reports/csv/
# → summary_smoke.csv        (key metrics)
# → http_metrics_smoke.csv   (detailed HTTP)
# → checks_smoke.csv         (checks)
# → thresholds_smoke.csv     (thresholds)

# Open in Excel
Start-Process reports/csv/summary_smoke.csv
```

**Time-series CSV (for analysis):**
```powershell
# Export full time-series data
k6 run --out csv=outputs/csv/timeseries.csv scenarios/load.js

# Analyze with Python/R/Excel
```

### 5. 🆕 Allure Reports (Enterprise)
```powershell
# Setup (one-time)
npm install

# Run test
k6 run scenarios/smoke.js

# Generate Allure report
npm run allure:generate

# Open Allure report
npm run allure:open

# Or use script
.\scripts\generate-report.ps1 -ReportType allure -Open
```

**Allure Features:**
- ✨ Professional UI
- 📊 Test suites & categories
- 📈 Historical trends
- 🎯 Test management
- 📎 Attachments

### 6. Generate All Reports
```powershell
# Run test
k6 run scenarios/load.js

# Generate all report types
.\scripts\generate-report.ps1 -ReportType all -Open
```

### 7. InfluxDB + Grafana (Real-time)
```powershell
# Start InfluxDB + Grafana
docker compose -f docker/docker-compose.yml up -d

# Run test with InfluxDB output
k6 run --out influxdb=http://localhost:8086/k6 scenarios/load.js

# Open Grafana: http://localhost:3000
# Import dashboard: https://grafana.com/grafana/dashboards/2587
```

### 8. Azure App Insights
Integration via extension or custom output.

### Report Comparison
```powershell
# Save baseline
Copy-Item reports/json/summary_load_latest.json reports/baseline.json

# Run new test
k6 run scenarios/load.js

# Compare (coming soon)
.\scripts\compare-reports.ps1 -Baseline baseline.json -Current summary_load_latest.json
```

👉 **Chi tiết:** [docs/REPORTING-GUIDE.md](docs/REPORTING-GUIDE.md)

## Monitoring During Test

### Azure App Insights
- Requests: p95/p99 latency, failed count
- Dependencies: Queue, Functions, Blob, IPFS/Polygon
- Performance counters: CPU, Memory, GC
- Custom metrics: Queue depth, cold start

### k6 Dashboard (cloud)
```powershell
# Sign up: https://app.k6.io
k6 login cloud --token YOUR_TOKEN

# Run with cloud output
k6 cloud scenarios/load.js
```

## Best Practices

### 1. Preparation
- ✅ Warm-up system before test (run smoke)
- ✅ Check .env and credentials
- ✅ Enable App Insights sampling 100%
- ✅ Record infrastructure configuration (SKU, instances)

### 2. During test
- ✅ Monitor real-time metrics (App Insights, Grafana)
- ✅ Log errors/warnings
- ✅ Don't change infrastructure during test

### 3. After test
- ✅ Compare with baseline
- ✅ Analyze bottleneck (CPU, Memory, DB, Queue, Functions)
- ✅ Propose specific optimizations
- ✅ Retest after optimization

### 4. Automation
- ✅ Fail build if thresholds exceeded
- ✅ Compare with previous run (trend)
- ✅ Alert on degradation
- ✅ Save artifacts (JSON, HTML)

## Troubleshooting

### 401/403 Errors
```powershell
# Check TOKEN in .env
echo $env:TOKEN

# Test token with curl/Postman first
curl -H "Authorization: Bearer $TOKEN" $API_URL/health
```

### Timeouts
```javascript
// Increase timeout in httpClient.js
export const params = {
  timeout: '60s',  // Default 30s
};
```

### Rate Limiting (429)
```javascript
// Reduce VUs or increase think time
import { sleep } from 'k6';

export default function() {
  // ... API call
  sleep(2);  // Increase from 1 to 2s
}
```

### Memory Issues
```powershell
# Reduce VUs or run distributed
k6 run --vus 50 scenarios/stress.js

# Or scale horizontal (multiple machines)
```

### Third-party Slow (IPFS/Polygon)
```javascript
// Increase timeout for external dependencies
const res = client.post('/verify', payload, { timeout: '120s' });
```

## Example Workflows

### 1. Development
```powershell
# After each PR/merge
.\scripts\run.ps1 -Scenario smoke
```

### 2. Staging
```powershell
# Before release
.\scripts\run.ps1 -Scenario load
.\scripts\run.ps1 -Scenario stress
```

### 3. Production (post-deploy)
```powershell
# Smoke test after deploy
k6 run -e API_URL=https://api.verifeyo.com scenarios/smoke.js
```

### 4. Capacity Planning
```powershell
# Find breaking point
k6 run scenarios/breakpoint.js

# Soak test
k6 run scenarios/soak.js
```

## 📚 Documentation

### Framework Documentation
- [📖 Reporting Guide](docs/REPORTING-GUIDE.md) - Complete reporting guide
- [⚙️ Config Guide](config/README.md) - Multi-environment configuration
- [📁 Reports Structure](reports/README.md) - Reports directory guide
- [📊 Outputs Structure](outputs/README.md) - Outputs directory guide
- [📝 CHANGELOG](CHANGELOG.md) - Version history and changes

### External References
- [k6 Documentation](https://k6.io/docs/)
- [k6 Examples](https://k6.io/docs/examples/)
- [k6 Thresholds](https://k6.io/docs/using-k6/thresholds/)
- [k6 Metrics](https://k6.io/docs/using-k6/metrics/)
- [k6 CI/CD](https://k6.io/docs/integrations/)
- [Allure Documentation](https://docs.qameta.io/allure/)
- [k6-reporter](https://github.com/benc-uk/k6-reporter)

## 🎯 Quick Links

### Setup
1. [Installation](#installation) - Install k6 và dependencies
2. [Configuration](#configuration) - Setup config files
3. [Usage](#usage) - Chạy tests

### Testing
1. [Test Scenarios](#usage) - Smoke, Load, Stress, Spike, Soak, Breakpoint
2. [Test Cases](#test-case-structure) - API tests, E2E tests
3. [Custom Metrics](#custom-metrics) - Define custom metrics

### Reporting
1. [Report Types](#-output-and-reports) - JSON, HTML, CSV, Allure
2. [Reporting Guide](docs/REPORTING-GUIDE.md) - Detailed guide
3. [Generate Reports](#-output-and-reports) - Auto-generate reports

### Advanced
1. [CI/CD Integration](#automation-testing-cicd) - GitHub Actions, Azure Pipelines
2. [Docker Setup](#run-with-docker) - Run trong container
3. [Monitoring](#monitoring-during-test) - Real-time monitoring

## 📊 NPM Scripts

```powershell
# k6 tests
npm run k6:smoke          # Smoke test
npm run k6:load           # Load test
npm run k6:stress         # Stress test
npm run k6:spike          # Spike test
npm run k6:soak           # Soak test
npm run k6:breakpoint     # Breakpoint test

# Reports
npm run allure:generate   # Generate Allure report
npm run allure:open       # Open Allure report
npm run allure:serve      # Serve Allure report
npm run report:html       # Generate HTML report
npm run report:clean      # Clean all reports

# Other tools
npm run lighthouse:desktop  # Lighthouse desktop
npm run lighthouse:mobile   # Lighthouse mobile
npm run newman:api          # Newman API tests
```

## 🆕 New Features

### 1. Multi-Environment Configuration
```powershell
# Switch environments easily
$env:ENVIRONMENT = "staging"
k6 run scenarios/smoke.js

$env:ENVIRONMENT = "prod"
k6 run scenarios/smoke.js
```

### 2. Auto CSV Export
```powershell
# Run test - CSV auto-generated
k6 run scenarios/load.js

# Analyze with Excel/Python/R
Start-Process reports/csv/summary_load.csv
```

### 3. Allure Reports
```powershell
# Run test & generate Allure report
k6 run scenarios/stress.js
npm run allure:serve
```

### 4. Report Generator
```powershell
# Generate all report types
.\scripts\generate-report.ps1 -ReportType all -Open
```

## Contact

Performance Testing Team
