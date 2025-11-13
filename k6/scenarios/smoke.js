/**
 * Smoke Test
 * 
 * Purpose: Quick check if system is working
 * Load: 1-2 VUs
 * Duration: 5 minutes
 * When: After each deploy, before running larger tests
 */

import { buildOptions } from '../options/common.js';
import { validateConfig, logConfig } from '../libs/env.js';
import { testFullPipeline } from '../tests/e2e/pipeline.e2e.js';
import { exportToCSV } from '../libs/csvExporter.js';
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.2/index.js';

// Validate config
validateConfig();

export const options = buildOptions({
  stages: [
    { duration: '1m', target: 2 },   // Ramp-up to 2 VUs
    { duration: '3m', target: 2 },   // Hold 2 VUs
    { duration: '1m', target: 0 },   // Ramp-down
  ],
}, 'e2e');

// Setup function (runs once at start)
export function setup() {
  logConfig();
  console.log('🔥 Starting Smoke Test...');
  console.log('Duration: 5 minutes');
  console.log('Max VUs: 2');
}

// Main test function
export default function() {
  testFullPipeline();
}

// Teardown function (runs once at end)
export function teardown(data) {
  console.log('✓ Smoke Test completed');
}

// Handle summary - export to multiple formats
export function handleSummary(data) {
  // Set test name for file naming
  __ENV.TEST_NAME = 'smoke_' + new Date().toISOString().replace(/[:.]/g, '-').substring(0, 19);
  
  return {
    'stdout': textSummary(data, { indent: ' ', enableColors: true }),
    'reports/json/summary_smoke_latest.json': JSON.stringify(data, null, 2),
    ...exportToCSV(data)
  };
}

