/**
 * Soak Test (Endurance Test)
 * 
 * Purpose: Detect memory leak, resource leak, degradation
 * Load: 100 CCU stable
 * Duration: 1 hour (can increase to 2-4h)
 * When: Before major release, after major optimization
 */

import { buildOptions } from '../options/common.js';
import { validateConfig, logConfig } from '../libs/env.js';
import { testFullPipeline } from '../tests/e2e/pipeline.e2e.js';

// Validate config
validateConfig();

export const options = buildOptions({
  stages: [
    { duration: '5m', target: 100 },   // Ramp-up to 100 VUs
    { duration: '1h', target: 100 },   // Hold 100 VUs for 1 hour
    { duration: '5m', target: 0 },     // Ramp-down
  ],
}, 'soak');  // Use soak thresholds (looser)

// Setup function
export function setup() {
  logConfig();
  console.log('⏱️  Starting Soak Test...');
  console.log('Duration: 1 hour + 10 min ramp');
  console.log('Load: 100 concurrent users (constant)');
  console.log('');
  console.log('Monitor for:');
  console.log('  - Memory usage trends (should be stable)');
  console.log('  - CPU usage trends (should be stable)');
  console.log('  - Response time degradation');
  console.log('  - Error rate increase over time');
  console.log('  - Database connection pool exhaustion');
  console.log('  - Queue lag increase');
  console.log('');
  console.log('⚠️  This test will run for over 1 hour');
  console.log('⚠️  Ensure monitoring is enabled');
}

// Main test function
export default function() {
  testFullPipeline();
}

// Teardown function
export function teardown(data) {
  console.log('✓ Soak Test completed');
  console.log('');
  console.log('Post-test analysis checklist:');
  console.log('  □ Compare first 10 min vs last 10 min metrics');
  console.log('  □ Check memory usage graph (should be flat)');
  console.log('  □ Check response time trends (should be stable)');
  console.log('  □ Check error rate (should be < 2%)');
  console.log('  □ Check App Insights for exceptions');
  console.log('  □ Check database connection count');
  console.log('  □ Review GC activity (if .NET)');
}

