/**
 * Environment Configuration
 * Manage and validate environment variables
 */

export const config = {
  // API Configuration
  apiUrl: __ENV.API_URL || 'https://staging-api.verifeyo.com',
  token: __ENV.TOKEN || '',
  
  // Test Configuration
  environment: __ENV.ENVIRONMENT || 'staging',
  thinkTime: parseInt(__ENV.THINK_TIME || '1'),
  
  // Thresholds
  p95Threshold: parseInt(__ENV.P95_THRESHOLD || '500'),
  p99Threshold: parseInt(__ENV.P99_THRESHOLD || '1000'),
  errorRateThreshold: parseFloat(__ENV.ERROR_RATE_THRESHOLD || '0.01'),
};

/**
 * Validate required configuration
 */
export function validateConfig() {
  const errors = [];
  
  if (!config.apiUrl) {
    errors.push('API_URL is required');
  }
  
  if (!config.token) {
    errors.push('TOKEN is required');
  }
  
  if (errors.length > 0) {
    throw new Error(`Configuration errors:\n${errors.join('\n')}`);
  }
}

/**
 * Log configuration at test start
 */
export function logConfig() {
  console.log('='.repeat(50));
  console.log('Test Configuration:');
  console.log(`  Environment: ${config.environment}`);
  console.log(`  API URL: ${config.apiUrl}`);
  console.log(`  Token: ${config.token.substring(0, 10)}...`);
  console.log(`  Think Time: ${config.thinkTime}s`);
  console.log(`  Thresholds: p95=${config.p95Threshold}ms, p99=${config.p99Threshold}ms`);
  console.log('='.repeat(50));
}

