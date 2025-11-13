# Changelog

All notable changes to this project will be documented in this file.

## [1.0.0] - 2024-XX-XX

### Added
- Initial framework setup
- k6 performance testing framework
  - Reusable libraries (env, httpClient, checks, metrics)
  - Common options and thresholds
  - API test cases (uploadJob, jobStatus, verify)
  - E2E pipeline test
  - 6 scenarios (smoke, load, stress, spike, soak, breakpoint)
- Lighthouse UI performance testing
  - Performance budgets configuration
  - PowerShell script for multiple runs
- Postman collections structure
- CI/CD integration
  - GitHub Actions workflow
  - Azure Pipelines YAML
  - Docker Compose setup
- Documentation
  - Test plan
  - NFR requirements
  - Quick start guide
  - CI/CD integration guide
- Scripts
  - PowerShell runner for k6
  - PowerShell runner for Lighthouse

### Configuration
- Environment variables template
- Thresholds based on NFR requirements
- Performance budgets for Lighthouse

### Infrastructure
- Docker Compose with InfluxDB + Grafana
- .gitignore for results and sensitive data

## [Future]

### Planned
- [ ] HTML report generation
- [ ] Comparison with baseline
- [ ] Integration with Azure App Insights
- [ ] Performance trends dashboard
- [ ] More test scenarios
- [ ] Data-driven tests with CSV

