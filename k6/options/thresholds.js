/**
 * Thresholds Configuration
 * Định nghĩa ngưỡng chấp nhận cho các metrics
 */

import { config } from '../libs/env.js';

/**
 * API Thresholds (mặc định)
 */
export const apiThresholds = {
  // HTTP Request Duration
  'http_req_duration': [
    `p(95)<${config.p95Threshold}`,  // p95 < 500ms
    `p(99)<${config.p99Threshold}`,  // p99 < 1000ms
  ],
  
  // HTTP Request Failed Rate
  'http_req_failed': [
    `rate<${config.errorRateThreshold}`,  // < 1% failed
  ],
  
  // Checks Pass Rate
  'checks': [
    'rate>0.99',  // > 99% checks pass
  ],
};

/**
 * E2E Thresholds
 */
export const e2eThresholds = {
  ...apiThresholds,
  
  // E2E Pipeline Latency
  'e2e_pipeline_latency_ms': [
    'p(50)<10000',  // median < 10s
    'p(95)<30000',  // p95 < 30s
  ],
  
  // Queue Latency
  'queue_latency_ms': [
    'p(95)<2000',  // p95 < 2s
  ],
};

/**
 * Soak Test Thresholds (lỏng hơn)
 */
export const soakThresholds = {
  'http_req_duration': [
    `p(95)<${config.p95Threshold * 1.2}`,  // p95 < 600ms (cho phép tăng 20%)
    `p(99)<${config.p99Threshold * 1.2}`,  // p99 < 1200ms
  ],
  'http_req_failed': [
    'rate<0.02',  // < 2% failed (cho phép cao hơn)
  ],
  'checks': [
    'rate>0.98',  // > 98% checks pass
  ],
};

/**
 * Breakpoint Thresholds (rất lỏng - chỉ đo không fail)
 */
export const breakpointThresholds = {
  // Không set thresholds nghiêm ngặt
  // Mục đích là tìm điểm gãy, không phải pass/fail
};

/**
 * Get thresholds theo loại test
 */
export function getThresholds(testType = 'api') {
  switch (testType) {
    case 'e2e':
      return e2eThresholds;
    case 'soak':
      return soakThresholds;
    case 'breakpoint':
      return breakpointThresholds;
    case 'api':
    default:
      return apiThresholds;
  }
}

