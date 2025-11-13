/**
 * Load Test
 * 
 * Purpose: Check performance at normal load
 * Load: 10 CCU (according to volumetrics)
 * Duration: 15 minutes
 * When: Regular testing, baseline performance
 */

import { buildOptions, buildStages } from '../options/common.js';
import { validateConfig, logConfig } from '../libs/env.js';
import { testFullPipeline } from '../tests/e2e/pipeline.e2e.js';

// Validate config
validateConfig();

export const options = buildOptions({
  stages: buildStages(
    10,     // Target 10 VUs
    '2m',   // Ramp-up 2 minutes
    '10m',  // Steady 10 minutes
    '3m'    // Ramp-down 3 minutes
  ),
}, 'e2e');

// Setup function
export function setup() {
  logConfig();
  console.log('📊 Starting Load Test...');
  console.log('Duration: 15 minutes');
  console.log('Target: 10 concurrent users');
  console.log('Expected: p95 < 500ms, error rate < 1%');
}

// Main test function
export default function() {
  testFullPipeline();
}

// Teardown function
export function teardown(data) {
  console.log('✓ Load Test completed');
  console.log('Review metrics to ensure thresholds are met');
}

