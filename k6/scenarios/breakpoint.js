/**
 * Breakpoint Test (Capacity Test)
 * 
 * Purpose: Find system breaking point, identify bottleneck components
 * Load: Ramp up until system starts failing
 * Duration: Until failure (may be > 30 minutes)
 * When: Capacity planning, find bottlenecks
 */

import { buildOptions, buildBreakpointStages } from '../options/common.js';
import { validateConfig, logConfig } from '../libs/env.js';
import { testFullPipeline } from '../tests/e2e/pipeline.e2e.js';

// Validate config
validateConfig();

export const options = buildOptions({
  // Increase by 50 VUs, each step 5 minutes
  // 50 → 100 → 150 → 200 → ... → 500
  stages: buildBreakpointStages(
    500,   // Max VUs
    50,    // Step size
    '5m'   // Duration per step
  ),
}, 'breakpoint');  // No strict thresholds

// Setup function
export function setup() {
  logConfig();
  console.log('🔥 Starting Breakpoint Test...');
  console.log('Pattern: Increase by 50 VUs every 5 minutes');
  console.log('Max: 500 VUs (or until system fails)');
  console.log('');
  console.log('⚠️  This test will run until failure');
  console.log('⚠️  Monitor App Insights closely');
  console.log('');
  console.log('Watch for breaking point indicators:');
  console.log('  - Response time > 2s consistently');
  console.log('  - Error rate > 5%');
  console.log('  - HTTP 5xx errors');
  console.log('  - HTTP 429 (rate limiting)');
  console.log('  - Timeouts');
  console.log('');
  console.log('Note which component fails first:');
  console.log('  - API Server (App Service)');
  console.log('  - Queue (Azure Queue)');
  console.log('  - Functions (Azure Functions)');
  console.log('  - Database (Table Storage)');
  console.log('  - Storage (Blob)');
  console.log('  - Third-party (IPFS/Polygon)');
}

// Main test function
export default function() {
  testFullPipeline();
}

// Teardown function
export function teardown(data) {
  console.log('✓ Breakpoint Test completed');
  console.log('');
  console.log('Report should include:');
  console.log('  1. Breaking point (# of VUs when system started failing)');
  console.log('  2. Component that failed first');
  console.log('  3. Error types at breaking point');
  console.log('  4. Resource utilization at breaking point:');
  console.log('     - CPU %');
  console.log('     - Memory %');
  console.log('     - Network bandwidth');
  console.log('     - Queue depth');
  console.log('     - Database connections');
  console.log('  5. Recommendations for scaling');
}

