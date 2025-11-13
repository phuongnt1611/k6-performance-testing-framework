/**
 * CSV Exporter
 * Export k6 metrics to CSV format for analysis
 */

import { sleep } from 'k6';
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.2/index.js';

/**
 * Export summary data to CSV format
 * @param {object} data - k6 summary data
 * @returns {object} CSV content by category
 */
export function exportToCSV(data) {
  const timestamp = new Date().toISOString();
  const testName = __ENV.TEST_NAME || 'test';
  
  return {
    // Summary metrics CSV
    'outputs/csv/summary_' + testName + '.csv': generateSummaryCSV(data, timestamp),
    
    // HTTP metrics CSV
    'outputs/csv/http_metrics_' + testName + '.csv': generateHttpMetricsCSV(data, timestamp),
    
    // Checks CSV
    'outputs/csv/checks_' + testName + '.csv': generateChecksCSV(data, timestamp),
    
    // Thresholds CSV
    'outputs/csv/thresholds_' + testName + '.csv': generateThresholdsCSV(data, timestamp),
  };
}

/**
 * Generate summary CSV with key metrics
 */
function generateSummaryCSV(data, timestamp) {
  let csv = 'timestamp,metric,value,unit\n';
  
  const metrics = data.metrics;
  
  // VUs
  if (metrics.vus) {
    csv += `${timestamp},vus_max,${metrics.vus.max},count\n`;
    csv += `${timestamp},vus_min,${metrics.vus.min},count\n`;
  }
  
  // Iterations
  if (metrics.iterations) {
    csv += `${timestamp},iterations_count,${metrics.iterations.count},count\n`;
    csv += `${timestamp},iterations_rate,${metrics.iterations.rate.toFixed(2)},per_second\n`;
  }
  
  // HTTP requests
  if (metrics.http_reqs) {
    csv += `${timestamp},http_reqs_count,${metrics.http_reqs.count},count\n`;
    csv += `${timestamp},http_reqs_rate,${metrics.http_reqs.rate.toFixed(2)},per_second\n`;
  }
  
  // HTTP duration
  if (metrics.http_req_duration) {
    const dur = metrics.http_req_duration;
    csv += `${timestamp},http_req_duration_avg,${dur.avg.toFixed(2)},ms\n`;
    csv += `${timestamp},http_req_duration_min,${dur.min.toFixed(2)},ms\n`;
    csv += `${timestamp},http_req_duration_max,${dur.max.toFixed(2)},ms\n`;
    csv += `${timestamp},http_req_duration_med,${dur.med.toFixed(2)},ms\n`;
    csv += `${timestamp},http_req_duration_p90,${dur['p(90)'].toFixed(2)},ms\n`;
    csv += `${timestamp},http_req_duration_p95,${dur['p(95)'].toFixed(2)},ms\n`;
    csv += `${timestamp},http_req_duration_p99,${dur['p(99)'].toFixed(2)},ms\n`;
  }
  
  // HTTP failed
  if (metrics.http_req_failed) {
    csv += `${timestamp},http_req_failed_rate,${(metrics.http_req_failed.rate * 100).toFixed(2)},percent\n`;
  }
  
  // Data sent/received
  if (metrics.data_sent) {
    csv += `${timestamp},data_sent,${(metrics.data_sent.count / 1024).toFixed(2)},KB\n`;
  }
  if (metrics.data_received) {
    csv += `${timestamp},data_received,${(metrics.data_received.count / 1024).toFixed(2)},KB\n`;
  }
  
  return csv;
}

/**
 * Generate detailed HTTP metrics CSV
 */
function generateHttpMetricsCSV(data, timestamp) {
  let csv = 'timestamp,metric,avg,min,max,med,p90,p95,p99,unit\n';
  
  const metrics = data.metrics;
  
  // HTTP request duration
  if (metrics.http_req_duration) {
    const m = metrics.http_req_duration;
    csv += `${timestamp},http_req_duration,${m.avg.toFixed(2)},${m.min.toFixed(2)},${m.max.toFixed(2)},${m.med.toFixed(2)},${m['p(90)'].toFixed(2)},${m['p(95)'].toFixed(2)},${m['p(99)'].toFixed(2)},ms\n`;
  }
  
  // HTTP request waiting
  if (metrics.http_req_waiting) {
    const m = metrics.http_req_waiting;
    csv += `${timestamp},http_req_waiting,${m.avg.toFixed(2)},${m.min.toFixed(2)},${m.max.toFixed(2)},${m.med.toFixed(2)},${m['p(90)'].toFixed(2)},${m['p(95)'].toFixed(2)},${m['p(99)'].toFixed(2)},ms\n`;
  }
  
  // HTTP request connecting
  if (metrics.http_req_connecting) {
    const m = metrics.http_req_connecting;
    csv += `${timestamp},http_req_connecting,${m.avg.toFixed(2)},${m.min.toFixed(2)},${m.max.toFixed(2)},${m.med.toFixed(2)},${m['p(90)'].toFixed(2)},${m['p(95)'].toFixed(2)},${m['p(99)'].toFixed(2)},ms\n`;
  }
  
  // HTTP request TLS handshaking
  if (metrics.http_req_tls_handshaking) {
    const m = metrics.http_req_tls_handshaking;
    csv += `${timestamp},http_req_tls_handshaking,${m.avg.toFixed(2)},${m.min.toFixed(2)},${m.max.toFixed(2)},${m.med.toFixed(2)},${m['p(90)'].toFixed(2)},${m['p(95)'].toFixed(2)},${m['p(99)'].toFixed(2)},ms\n`;
  }
  
  // HTTP request sending
  if (metrics.http_req_sending) {
    const m = metrics.http_req_sending;
    csv += `${timestamp},http_req_sending,${m.avg.toFixed(2)},${m.min.toFixed(2)},${m.max.toFixed(2)},${m.med.toFixed(2)},${m['p(90)'].toFixed(2)},${m['p(95)'].toFixed(2)},${m['p(99)'].toFixed(2)},ms\n`;
  }
  
  // HTTP request receiving
  if (metrics.http_req_receiving) {
    const m = metrics.http_req_receiving;
    csv += `${timestamp},http_req_receiving,${m.avg.toFixed(2)},${m.min.toFixed(2)},${m.max.toFixed(2)},${m.med.toFixed(2)},${m['p(90)'].toFixed(2)},${m['p(95)'].toFixed(2)},${m['p(99)'].toFixed(2)},ms\n`;
  }
  
  return csv;
}

/**
 * Generate checks CSV
 */
function generateChecksCSV(data, timestamp) {
  let csv = 'timestamp,check_name,passes,fails,pass_rate\n';
  
  const checks = data.metrics.checks;
  if (!checks) {
    return csv;
  }
  
  // Note: k6 summary doesn't provide detailed check names
  // This is aggregate data
  csv += `${timestamp},all_checks,${checks.passes},${checks.fails},${(checks.rate * 100).toFixed(2)}\n`;
  
  return csv;
}

/**
 * Generate thresholds CSV
 */
function generateThresholdsCSV(data, timestamp) {
  let csv = 'timestamp,threshold,status\n';
  
  const thresholds = data.root_group.checks;
  if (!thresholds) {
    return csv;
  }
  
  for (const check of thresholds) {
    const status = check.passes > 0 ? 'PASS' : 'FAIL';
    csv += `${timestamp},"${check.name}",${status}\n`;
  }
  
  return csv;
}

/**
 * Generate custom metrics CSV
 * For user-defined Trend, Counter, Rate metrics
 */
export function generateCustomMetricsCSV(data, timestamp, metricNames) {
  let csv = 'timestamp,metric,value,unit\n';
  
  for (const metricName of metricNames) {
    const metric = data.metrics[metricName];
    if (!metric) continue;
    
    if (metric.type === 'trend') {
      csv += `${timestamp},${metricName}_avg,${metric.avg.toFixed(2)},${metric.type}\n`;
      csv += `${timestamp},${metricName}_p95,${metric['p(95)'].toFixed(2)},${metric.type}\n`;
      csv += `${timestamp},${metricName}_p99,${metric['p(99)'].toFixed(2)},${metric.type}\n`;
    } else if (metric.type === 'counter') {
      csv += `${timestamp},${metricName}_count,${metric.count},${metric.type}\n`;
      csv += `${timestamp},${metricName}_rate,${metric.rate.toFixed(2)},${metric.type}\n`;
    } else if (metric.type === 'rate') {
      csv += `${timestamp},${metricName}_rate,${(metric.rate * 100).toFixed(2)},percent\n`;
    }
  }
  
  return csv;
}

/**
 * Create CSV-friendly summary for handleSummary()
 * Usage in scenario file:
 * 
 * import { exportToCSV } from '../libs/csvExporter.js';
 * 
 * export function handleSummary(data) {
 *   return {
 *     'stdout': textSummary(data, { indent: ' ', enableColors: true }),
 *     ...exportToCSV(data)
 *   };
 * }
 */

/**
 * Format data for time-series CSV (requires --out csv=file.csv)
 * This is a helper to explain the format
 */
export function getTimeSeriesCSVInfo() {
  return `
Time-series CSV Export:
Use k6 built-in CSV output for time-series data:

  k6 run --out csv=outputs/csv/timeseries.csv scenarios/load.js

Output format:
  metric_name,timestamp,metric_value,check,error,error_code,expected_response,group,method,name,proto,scenario,status,subproto,tls_version,url,extra_tags

Example row:
  http_req_duration,1642252800,245.5,,,,,,,GET,https://api.com/upload,HTTP/1.1,default,201,,,,,

Benefits:
  - Full time-series data (every data point)
  - Can plot over time
  - Can analyze trends, spikes, patterns
  - Can correlate with other monitoring data

Analysis:
  - Load in Excel/Google Sheets
  - Load in Python pandas
  - Load in R tidyverse
  - Load in InfluxDB/Grafana
`;
}

/**
 * Helper to create comparison CSV between baseline and current
 */
export function generateComparisonCSV(baselineData, currentData) {
  let csv = 'metric,baseline,current,diff,diff_percent,status\n';
  
  const metrics = ['http_req_duration', 'http_req_failed', 'http_reqs'];
  
  for (const metricName of metrics) {
    const baseline = baselineData.metrics[metricName];
    const current = currentData.metrics[metricName];
    
    if (!baseline || !current) continue;
    
    if (metricName === 'http_req_duration') {
      // Compare p95
      const baselineP95 = baseline['p(95)'];
      const currentP95 = current['p(95)'];
      const diff = currentP95 - baselineP95;
      const diffPercent = (diff / baselineP95 * 100).toFixed(2);
      const status = diff > 0 ? 'REGRESSION' : 'IMPROVEMENT';
      
      csv += `${metricName}_p95,${baselineP95.toFixed(2)},${currentP95.toFixed(2)},${diff.toFixed(2)},${diffPercent},${status}\n`;
      
    } else if (metricName === 'http_req_failed') {
      // Compare error rate
      const baselineRate = baseline.rate;
      const currentRate = current.rate;
      const diff = currentRate - baselineRate;
      const diffPercent = (diff / baselineRate * 100).toFixed(2);
      const status = diff > 0 ? 'REGRESSION' : 'IMPROVEMENT';
      
      csv += `${metricName}_rate,${(baselineRate * 100).toFixed(2)},${(currentRate * 100).toFixed(2)},${(diff * 100).toFixed(2)},${diffPercent},${status}\n`;
      
    } else if (metricName === 'http_reqs') {
      // Compare throughput
      const baselineRate = baseline.rate;
      const currentRate = current.rate;
      const diff = currentRate - baselineRate;
      const diffPercent = (diff / baselineRate * 100).toFixed(2);
      const status = diff > 0 ? 'IMPROVEMENT' : 'REGRESSION';
      
      csv += `${metricName}_rate,${baselineRate.toFixed(2)},${currentRate.toFixed(2)},${diff.toFixed(2)},${diffPercent},${status}\n`;
    }
  }
  
  return csv;
}

