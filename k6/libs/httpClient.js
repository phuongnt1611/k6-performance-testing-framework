/**
 * HTTP Client
 * Wrapper for http requests with authentication and common configuration
 */

import http from 'k6/http';
import { config } from './env.js';

/**
 * Default request parameters
 */
export const params = {
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${config.token}`,
  },
  timeout: '30s',
  tags: { name: 'API' },
};

/**
 * HTTP Client với authentication
 */
export const client = {
  /**
   * GET request
   */
  get(path, customParams = {}) {
    const url = `${config.apiUrl}${path}`;
    const mergedParams = { ...params, ...customParams };
    return http.get(url, mergedParams);
  },

  /**
   * POST request
   */
  post(path, body, customParams = {}) {
    const url = `${config.apiUrl}${path}`;
    const payload = typeof body === 'string' ? body : JSON.stringify(body);
    const mergedParams = { ...params, ...customParams };
    return http.post(url, payload, mergedParams);
  },

  /**
   * PUT request
   */
  put(path, body, customParams = {}) {
    const url = `${config.apiUrl}${path}`;
    const payload = typeof body === 'string' ? body : JSON.stringify(body);
    const mergedParams = { ...params, ...customParams };
    return http.put(url, payload, mergedParams);
  },

  /**
   * DELETE request
   */
  del(path, customParams = {}) {
    const url = `${config.apiUrl}${path}`;
    const mergedParams = { ...params, ...customParams };
    return http.del(url, null, mergedParams);
  },

  /**
   * PATCH request
   */
  patch(path, body, customParams = {}) {
    const url = `${config.apiUrl}${path}`;
    const payload = typeof body === 'string' ? body : JSON.stringify(body);
    const mergedParams = { ...params, ...customParams };
    return http.patch(url, payload, mergedParams);
  },
};

/**
 * Batch requests (parallel)
 */
export function batchRequests(requests) {
  return http.batch(requests);
}

