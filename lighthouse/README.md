# Lighthouse Performance Testing

UI/Frontend performance testing for Verifeyo using Google Lighthouse.

## NFR Requirements

- Performance Score ≥ 90
- First Contentful Paint (FCP) ≤ 1.5s
- Largest Contentful Paint (LCP) ≤ 2.5s
- Time to Interactive (TTI) ≤ 3s
- Total Blocking Time (TBT) ≤ 200ms
- Cumulative Layout Shift (CLS) ≤ 0.1
- Speed Index ≤ 3s

## Installation

```powershell
npm install -g lighthouse
```

## Usage

### Desktop
```powershell
lighthouse https://your-app.com --preset=desktop --output=html --output-path=results/desktop.html
```

### Mobile
```powershell
lighthouse https://your-app.com --preset=mobile --output=html --output-path=results/mobile.html
```

### With Performance Budgets
```powershell
lighthouse https://your-app.com --budget-path=configs/budgets.json --output=html --output-path=results/report.html
```

### Run multiple times and get median
```powershell
.\scripts\run-lighthouse.ps1 -Url https://your-app.com -Runs 5
```

## Results

Results are saved in `results/`:
- HTML: detailed report with screenshots
- JSON: raw data for analysis
- CSV: time-based comparison

## Best Practices

1. Run in Incognito mode
2. Disable all extensions
3. Run multiple times (3-5) and take median
4. Test both desktop and mobile
5. Compare with competitors
