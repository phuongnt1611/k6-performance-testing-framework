/**
 * Common Options Builder
 * Function helper để build k6 options
 */

import { getThresholds } from './thresholds.js';

/**
 * Build k6 options với cấu hình chung
 * 
 * @param {Object} customOptions - Custom options để merge
 * @param {String} testType - Loại test: 'api', 'e2e', 'soak', 'breakpoint'
 * @returns {Object} k6 options
 */
export function buildOptions(customOptions = {}, testType = 'api') {
  const baseOptions = {
    // Thresholds
    thresholds: getThresholds(testType),
    
    // No VUs (sẽ set trong scenarios)
    noVUConnectionReuse: false,
    
    // User agent
    userAgent: 'k6-performance-test/1.0',
    
    // Batch requests
    batch: 20,
    batchPerHost: 10,
    
    // Timeouts
    httpDebug: 'full',
    
    // Tags
    tags: {
      test_type: testType,
      environment: __ENV.ENVIRONMENT || 'staging',
    },
    
    // Summary
    summaryTrendStats: ['min', 'avg', 'med', 'p(90)', 'p(95)', 'p(99)', 'max'],
    
    // No connection reuse để test thực tế hơn
    // (set true nếu muốn giảm overhead)
    noConnectionReuse: false,
  };
  
  // Merge với custom options
  return {
    ...baseOptions,
    ...customOptions,
    thresholds: {
      ...baseOptions.thresholds,
      ...(customOptions.thresholds || {}),
    },
    tags: {
      ...baseOptions.tags,
      ...(customOptions.tags || {}),
    },
  };
}

/**
 * Build stages cho ramping VUs
 * 
 * @param {Number} targetVUs - Số VUs mục tiêu
 * @param {String} rampUp - Thời gian ramp up (ví dụ: '2m')
 * @param {String} steady - Thời gian steady (ví dụ: '5m')
 * @param {String} rampDown - Thời gian ramp down (ví dụ: '2m')
 * @returns {Array} stages
 */
export function buildStages(targetVUs, rampUp = '2m', steady = '5m', rampDown = '2m') {
  return [
    { duration: rampUp, target: targetVUs },
    { duration: steady, target: targetVUs },
    { duration: rampDown, target: 0 },
  ];
}

/**
 * Build stages cho breakpoint test
 * 
 * @param {Number} maxVUs - Số VUs tối đa
 * @param {Number} step - Bước nhảy
 * @param {String} stepDuration - Thời gian mỗi bước
 * @returns {Array} stages
 */
export function buildBreakpointStages(maxVUs = 500, step = 50, stepDuration = '5m') {
  const stages = [];
  for (let vus = step; vus <= maxVUs; vus += step) {
    stages.push({ duration: stepDuration, target: vus });
  }
  return stages;
}

/**
 * Build stages cho spike test
 * 
 * @param {Number} normalVUs - VUs bình thường
 * @param {Number} spikeVUs - VUs spike
 * @param {String} spikeDuration - Thời gian spike
 * @returns {Array} stages
 */
export function buildSpikeStages(normalVUs = 10, spikeVUs = 100, spikeDuration = '1m') {
  return [
    { duration: '2m', target: normalVUs },
    { duration: '30s', target: spikeVUs },  // Spike nhanh
    { duration: spikeDuration, target: spikeVUs },
    { duration: '30s', target: normalVUs },  // Giảm nhanh
    { duration: '2m', target: normalVUs },
    { duration: '1m', target: 0 },
  ];
}

