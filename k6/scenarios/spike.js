/**
 * Spike Test
 * 
 * Purpose: Check system when load spikes suddenly
 * Load: 10 → 100 → 10 CCU
 * Duration: 10 minutes
 * When: Check auto-scaling, rate limiting, circuit breaker
 */

import { buildOptions, buildSpikeStages } from '../options/common.js';
import { validateConfig, logConfig } from '../libs/env.js';
import { testFullPipeline } from '../tests/e2e/pipeline.e2e.js';

// Validate config
validateConfig();

export const options = buildOptions({
  stages: buildSpikeStages(
    10,     // Normal load: 10 VUs
    100,    // Spike load: 100 VUs
    '2m'    // Spike duration: 2 minutes
  ),
}, 'e2e');

// Setup function
export function setup() {
  logConfig();
  console.log('⚡ Starting Spike Test...');
  console.log('Duration: ~10 minutes');
  console.log('Pattern: 10 → 100 → 10 users');
  console.log('Watch for:');
  console.log('  - Auto-scaling response time');
  console.log('  - Rate limiting (429 errors)');
  console.log('  - Recovery after spike');
}

// Main test function
export default function() {
  testFullPipeline();
}

// Teardown function
export function teardown(data) {
  console.log('✓ Spike Test completed');
  console.log('Review:');
  console.log('  - How quickly did system scale up?');
  console.log('  - Any errors during spike?');
  console.log('  - Did system recover after spike?');
}

