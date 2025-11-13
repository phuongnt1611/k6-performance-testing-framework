/**
 * Reusable Checks
 * Define common checks for reuse
 */

import { check } from 'k6';

/**
 * Basic API response check
 */
export function apiChecks(response, expectedStatus = 200) {
  return check(response, {
    [`status is ${expectedStatus}`]: (r) => r.status === expectedStatus,
    'response time < 500ms': (r) => r.timings.duration < 500,
    'response time < 1000ms': (r) => r.timings.duration < 1000,
    'no error in response': (r) => !r.json('error'),
  });
}

/**
 * Detailed API response check
 */
export function detailedApiChecks(response, expectedStatus = 200) {
  return check(response, {
    [`status is ${expectedStatus}`]: (r) => r.status === expectedStatus,
    'status is not 5xx': (r) => r.status < 500,
    'response time < 500ms': (r) => r.timings.duration < 500,
    'response time < 1000ms': (r) => r.timings.duration < 1000,
    'response time < 2000ms': (r) => r.timings.duration < 2000,
    'has response body': (r) => r.body.length > 0,
    'content-type is JSON': (r) => r.headers['Content-Type']?.includes('application/json'),
  });
}

/**
 * Check for POST/PUT (201 Created)
 */
export function createChecks(response) {
  return check(response, {
    'status is 201': (r) => r.status === 201,
    'response time < 1000ms': (r) => r.timings.duration < 1000,
    'has id in response': (r) => {
      try {
        return r.json('id') !== undefined || r.json('jobId') !== undefined;
      } catch {
        return false;
      }
    },
  });
}

/**
 * Check for GET list
 */
export function listChecks(response) {
  return check(response, {
    'status is 200': (r) => r.status === 200,
    'response time < 500ms': (r) => r.timings.duration < 500,
    'response is array': (r) => {
      try {
        return Array.isArray(r.json());
      } catch {
        return false;
      }
    },
  });
}

/**
 * Check for E2E flow
 */
export function e2eChecks(response, stepName) {
  return check(response, {
    [`[${stepName}] status is success (2xx)`]: (r) => r.status >= 200 && r.status < 300,
    [`[${stepName}] no server error (5xx)`]: (r) => r.status < 500,
    [`[${stepName}] response time < 2s`]: (r) => r.timings.duration < 2000,
  });
}

/**
 * Check with custom message
 */
export function customCheck(response, checkName, condition) {
  return check(response, {
    [checkName]: condition,
  });
}

