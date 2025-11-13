# Getting Started - Verifeyo Performance Testing

## 🚀 Get Started in 5 Minutes

### 1. Install Tools
```powershell
# k6
choco install k6

# Lighthouse
npm install -g lighthouse
```

### 2. Configuration
```powershell
cd verifeyo-performance-testing/k6
Copy-Item env.example .env
# Edit .env with API_URL and TOKEN
```

### 3. Run First Test
```powershell
k6 run scenarios/smoke.js
```

✅ If test passes → Move to next section  
❌ If fails → See [Troubleshooting](#troubleshooting)

## 📚 Documentation

- **[Quick Start Guide](docs/quick-start.md)**: Detailed step-by-step guide
- **[Test Plan](docs/test-plan.md)**: Complete test plan
- **[NFR Requirements](docs/nfr-requirements.md)**: Non-functional requirements
- **[CI/CD Integration](docs/ci-cd-integration.md)**: Pipeline integration

## 🗂️ Project Structure

```
verifeyo-performance-testing/
├── k6/                     # k6 framework
│   ├── scenarios/         # Test scenarios
│   ├── tests/             # Test cases
│   ├── libs/              # Shared libraries
│   └── scripts/           # Utility scripts
├── lighthouse/            # Lighthouse UI testing
├── postman/              # Postman collections
└── docs/                 # Documentation
```

## 🎯 Test Scenarios

| Scenario | Purpose | Duration | Load | When to run |
|----------|---------|----------|------|-------------|
| **smoke** | Quick check | 5 minutes | 2 VUs | After deploy |
| **load** | Normal load | 15 minutes | 10 VUs | Regular |
| **stress** | MVP benchmark | 20 minutes | 100 VUs | Before release |
| **spike** | Sudden spike | 10 minutes | 10→100→10 | Auto-scaling |
| **soak** | Memory leak | 1 hour+ | 100 VUs | Before release |
| **breakpoint** | Find breaking point | Until fail | Ramp up | Capacity planning |

## ⚡ Run Tests

### k6 - API Performance
```powershell
# Smoke test
k6 run k6/scenarios/smoke.js

# Load test
k6 run k6/scenarios/load.js

# Or use script
.\k6\scripts\run.ps1 -Scenario smoke
```

### Lighthouse - UI Performance
```powershell
# Desktop
lighthouse https://your-app.com --preset=desktop --output=html

# Mobile
lighthouse https://your-app.com --preset=mobile --output=html

# Or use script (run 3 times, get median)
.\lighthouse\scripts\run-lighthouse.ps1 -Url https://your-app.com -Runs 3
```

### Docker
```powershell
# Run k6 in Docker
docker compose -f k6/docker/docker-compose.yml run --rm k6 run /work/scenarios/smoke.js

# Start InfluxDB + Grafana
docker compose -f k6/docker/docker-compose.yml up -d influxdb grafana
```

## 📊 View Results

### Console
- Real-time metrics displayed directly
- Summary report at end of test

### JSON Output
```powershell
k6 run --out json=results/test.json scenarios/smoke.js
```

### HTML Report
```powershell
# Install k6-to-html
npm install -g k6-to-html

# Convert
k6-to-html results/test.json results/test.html
```

### Grafana Dashboard
```powershell
# Start Grafana
docker compose -f k6/docker/docker-compose.yml up -d

# Run k6 with InfluxDB output
k6 run --out influxdb=http://localhost:8086/k6 scenarios/load.js

# Open http://localhost:3000 (admin/admin123456)
```

## ✅ Acceptance Thresholds

### API
- ✓ p95 response time ≤ 500ms
- ✓ p99 response time ≤ 1000ms
- ✓ Error rate ≤ 1%

### UI (Lighthouse)
- ✓ Performance Score ≥ 90
- ✓ FCP ≤ 1.5s
- ✓ LCP ≤ 2.5s
- ✓ TTI ≤ 3s
- ✓ TBT ≤ 200ms
- ✓ CLS ≤ 0.1

## 🔧 Troubleshooting

### 401/403 Error
```powershell
# Check TOKEN
echo $env:TOKEN

# Test connection
curl -H "Authorization: Bearer YOUR_TOKEN" https://your-api.com/health
```

### Timeout
- Increase timeout in `k6/libs/httpClient.js`
- Check network/firewall

### Rate Limit (429)
- Reduce VUs: `k6 run --vus 5 scenarios/load.js`
- Increase think time in test
- Contact admin to increase rate limit

### k6 not found
- Restart terminal after installation
- Check PATH: `where k6`

## 🔄 CI/CD

### GitHub Actions
```powershell
# Copy workflow
Copy-Item k6\ci\github-actions.yml .github\workflows\k6-performance.yml

# Add secrets: API_URL, API_TOKEN
# Trigger: Actions → Run workflow
```

### Azure Pipelines
```powershell
# Copy pipeline
Copy-Item k6\ci\azure-pipelines.yml azure-pipelines-performance.yml

# Create variable group: performance-testing-secrets
# Run pipeline
```

See details: [CI/CD Integration Guide](docs/ci-cd-integration.md)

## 📝 Checklist Before Running

- [ ] k6 installed: `k6 version`
- [ ] Lighthouse installed: `lighthouse --version`
- [ ] `.env` file configured
- [ ] Valid TOKEN with permissions
- [ ] API connection test successful
- [ ] Staging/production environment ready

## 🎓 Best Practices

1. **Always run smoke test first**: Ensure system is working
2. **Warm-up system**: Run smoke before main test
3. **Monitor during test**: Open App Insights/Grafana
4. **Save infrastructure config**: SKU, instances, settings
5. **Compare with baseline**: Track performance trends
6. **Run multiple times**: Ensure consistency (3-5 runs)
7. **Lighthouse**: Incognito mode, disable extensions

## 📞 Support

- **Documentation**: [docs/](docs/)
- **Issues**: GitHub Issues
- **Email**: [your-email]
- **Teams**: [channel]

## 🚦 Next Steps

1. ✅ Run smoke test successfully
2. ⏭️ Run load test (15 minutes)
3. ⏭️ Run stress test (20 minutes)
4. ⏭️ Run Lighthouse test
5. ⏭️ Integrate into CI/CD
6. ⏭️ Setup Grafana dashboard
7. ⏭️ Document baseline metrics

---

**Happy Testing! 🎉**
