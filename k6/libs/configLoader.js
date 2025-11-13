/**
 * Config Loader
 * Load configuration từ JSON files dựa trên environment
 */

import { SharedArray } from 'k6/data';

// Cache để tránh load lại nhiều lần
let configCache = null;

/**
 * Load config từ JSON file
 * @param {string} environment - Environment name (dev, staging, prod)
 * @returns {object} Configuration object
 */
export function loadConfig(environment = null) {
  // Nếu đã cache, return cache
  if (configCache) {
    return configCache;
  }

  // Lấy environment từ parameter hoặc env variable
  const env = environment || __ENV.ENVIRONMENT || 'staging';
  
  // Load config file
  const configPath = `../config/${env}.env.json`;
  
  try {
    // Sử dụng SharedArray để share data giữa các VUs
    const configData = new SharedArray('config', function() {
      const data = JSON.parse(open(configPath));
      return [data];
    });
    
    const config = configData[0];
    
    // Override từ environment variables nếu có
    config.api.baseUrl = __ENV.API_URL || config.api.baseUrl;
    config.auth.token = __ENV.TOKEN || config.auth.token;
    config.test.thinkTime = parseInt(__ENV.THINK_TIME || config.test.thinkTime);
    
    // Override thresholds nếu có
    if (__ENV.P95_THRESHOLD) {
      config.thresholds.http_req_duration.p95 = parseInt(__ENV.P95_THRESHOLD);
    }
    if (__ENV.P99_THRESHOLD) {
      config.thresholds.http_req_duration.p99 = parseInt(__ENV.P99_THRESHOLD);
    }
    if (__ENV.ERROR_RATE_THRESHOLD) {
      config.thresholds.http_req_failed.rate = parseFloat(__ENV.ERROR_RATE_THRESHOLD);
    }
    
    // Validate config
    validateConfig(config);
    
    // Cache config
    configCache = config;
    
    console.log(`✅ Loaded config for environment: ${env}`);
    return config;
    
  } catch (error) {
    console.error(`❌ Failed to load config from ${configPath}`);
    console.error(`Error: ${error.message}`);
    throw error;
  }
}

/**
 * Validate configuration
 * @param {object} config - Configuration object
 */
function validateConfig(config) {
  const errors = [];
  
  // Validate API settings
  if (!config.api || !config.api.baseUrl) {
    errors.push('api.baseUrl is required');
  }
  if (config.api.baseUrl && !config.api.baseUrl.startsWith('http')) {
    errors.push('api.baseUrl must start with http:// or https://');
  }
  
  // Validate auth
  if (!config.auth || !config.auth.token) {
    errors.push('auth.token is required');
  }
  if (config.auth.token && config.auth.token.includes('your_') && config.auth.token.includes('_token_here')) {
    console.warn('⚠️  Warning: Using placeholder token. Please set TOKEN environment variable.');
  }
  
  // Validate thresholds
  if (config.thresholds) {
    if (config.thresholds.http_req_duration) {
      if (config.thresholds.http_req_duration.p95 <= 0) {
        errors.push('thresholds.http_req_duration.p95 must be > 0');
      }
      if (config.thresholds.http_req_duration.p99 <= 0) {
        errors.push('thresholds.http_req_duration.p99 must be > 0');
      }
      if (config.thresholds.http_req_duration.p99 < config.thresholds.http_req_duration.p95) {
        errors.push('thresholds.http_req_duration.p99 must be >= p95');
      }
    }
    
    if (config.thresholds.http_req_failed) {
      if (config.thresholds.http_req_failed.rate < 0 || config.thresholds.http_req_failed.rate > 1) {
        errors.push('thresholds.http_req_failed.rate must be between 0 and 1');
      }
    }
  }
  
  // Validate test settings
  if (config.test) {
    if (config.test.thinkTime < 0) {
      errors.push('test.thinkTime must be >= 0');
    }
  }
  
  // Throw error nếu có lỗi
  if (errors.length > 0) {
    throw new Error(`Configuration validation failed:\n${errors.join('\n')}`);
  }
}

/**
 * Build k6 thresholds từ config
 * @param {object} config - Configuration object
 * @returns {object} k6 thresholds object
 */
export function buildThresholds(config) {
  const thresholds = {};
  
  if (config.thresholds.http_req_duration) {
    thresholds['http_req_duration'] = [
      `p(95)<${config.thresholds.http_req_duration.p95}`,
      `p(99)<${config.thresholds.http_req_duration.p99}`,
    ];
  }
  
  if (config.thresholds.http_req_failed) {
    thresholds['http_req_failed'] = [
      `rate<${config.thresholds.http_req_failed.rate}`
    ];
  }
  
  if (config.thresholds.http_reqs) {
    thresholds['http_reqs'] = [
      `rate>=${config.thresholds.http_reqs.min_rate}`
    ];
  }
  
  return thresholds;
}

/**
 * Build k6 tags từ config
 * @param {object} config - Configuration object
 * @returns {object} k6 tags object
 */
export function buildTags(config) {
  return config.tags || {};
}

/**
 * Get API client params từ config
 * @param {object} config - Configuration object
 * @returns {object} HTTP params
 */
export function getHttpParams(config) {
  return {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `${config.auth.type} ${config.auth.token}`
    },
    timeout: config.api.timeout,
  };
}

/**
 * Print config summary
 * @param {object} config - Configuration object
 */
export function printConfigSummary(config) {
  console.log('\n' + '='.repeat(60));
  console.log('📋 TEST CONFIGURATION');
  console.log('='.repeat(60));
  console.log(`Environment:     ${config.environment}`);
  console.log(`API URL:         ${config.api.baseUrl}`);
  console.log(`Think Time:      ${config.test.thinkTime}s`);
  console.log(`p95 Threshold:   ${config.thresholds.http_req_duration.p95}ms`);
  console.log(`p99 Threshold:   ${config.thresholds.http_req_duration.p99}ms`);
  console.log(`Error Rate:      <${(config.thresholds.http_req_failed.rate * 100).toFixed(1)}%`);
  console.log(`Min Throughput:  ${config.thresholds.http_reqs.min_rate} RPS`);
  console.log(`Reporting:`);
  console.log(`  - Console:     ${config.reporting.console ? '✅' : '❌'}`);
  console.log(`  - JSON:        ${config.reporting.json ? '✅' : '❌'}`);
  console.log(`  - HTML:        ${config.reporting.html ? '✅' : '❌'}`);
  console.log(`  - CSV:         ${config.reporting.csv ? '✅' : '❌'}`);
  console.log(`  - Allure:      ${config.reporting.allure ? '✅' : '❌'}`);
  console.log('='.repeat(60) + '\n');
}

/**
 * Reset cache (dùng cho testing)
 */
export function resetConfigCache() {
  configCache = null;
}

