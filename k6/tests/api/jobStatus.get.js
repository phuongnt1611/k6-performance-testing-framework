/**
 * GET /upload-jobs/{id}/status
 * Lấy trạng thái job
 */

import { client } from '../../libs/httpClient.js';
import { apiChecks } from '../../libs/checks.js';

/**
 * Test get job status
 * 
 * @param {String} jobId - Job ID
 * @returns {String} Status hoặc null nếu failed
 */
export function testGetJobStatus(jobId) {
  const res = client.get(`/api/upload-jobs/${jobId}/status`, {
    tags: { name: 'GetJobStatus' },
  });
  
  const passed = apiChecks(res, 200);
  
  if (passed) {
    try {
      const data = res.json();
      return data.status || null;
    } catch (e) {
      console.error('Failed to parse response JSON:', e);
      return null;
    }
  }
  
  return null;
}

/**
 * Test get job detail
 * 
 * @param {String} jobId - Job ID
 * @returns {Object} Job object hoặc null
 */
export function testGetJobDetail(jobId) {
  const res = client.get(`/api/upload-jobs/${jobId}`, {
    tags: { name: 'GetJobDetail' },
  });
  
  const passed = apiChecks(res, 200);
  
  if (passed) {
    try {
      return res.json();
    } catch (e) {
      console.error('Failed to parse response JSON:', e);
      return null;
    }
  }
  
  return null;
}

