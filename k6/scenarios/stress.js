/**
 * Stress Test
 * 
 * Purpose: MVP benchmark - 100 CCU for 1 hour
 * Load: Ramp up to 100 CCU
 * Duration: 20 minutes (or change to 1h for full soak)
 * When: Check MVP requirements, before release
 */

import { buildOptions, buildStages } from '../options/common.js';
import { validateConfig, logConfig } from '../libs/env.js';
import { testFullPipeline } from '../tests/e2e/pipeline.e2e.js';

// Validate config
validateConfig();

export const options = buildOptions({
  stages: buildStages(
    100,    // Target 100 VUs (MVP requirement)
    '5m',   // Ramp-up 5 minutes
    '10m',  // Steady 10 minutes
    '5m'    // Ramp-down 5 minutes
  ),
}, 'e2e');

// Setup function
export function setup() {
  logConfig();
  console.log('💪 Starting Stress Test...');
  console.log('Duration: 20 minutes');
  console.log('Target: 100 concurrent users (MVP)');
  console.log('Expected: p95 < 500ms, no 5xx errors');
  console.log('⚠️  Monitor App Insights for bottlenecks');
}

// Main test function
export default function() {
  testFullPipeline();
}

// Teardown function
export function teardown(data) {
  console.log('✓ Stress Test completed');
  console.log('Check App Insights for:');
  console.log('  - CPU/Memory usage');
  console.log('  - Queue depth');
  console.log('  - Function cold starts');
  console.log('  - Database/Storage throttling');
}

