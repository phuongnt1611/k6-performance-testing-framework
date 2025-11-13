/**
 * POST /upload-jobs
 * Tạo upload job mới
 */

import { client } from '../../libs/httpClient.js';
import { createChecks } from '../../libs/checks.js';
import { jobCreatedCount } from '../../libs/metrics.js';

/**
 * Test create upload job
 * 
 * @param {Object} payload - Request payload
 * @returns {Object} Response JSON hoặc null nếu failed
 */
export function testCreateUploadJob(payload) {
  const res = client.post('/api/upload-jobs', payload, {
    tags: { name: 'CreateUploadJob' },
  });
  
  const passed = createChecks(res);
  
  if (passed) {
    jobCreatedCount.add(1);
    try {
      return res.json();
    } catch (e) {
      console.error('Failed to parse response JSON:', e);
      return null;
    }
  }
  
  return null;
}

/**
 * Sample payload
 */
export const samplePayload = {
  videoUrl: 'https://example.com/video.mp4',
  metadata: {
    title: 'Sample Video',
    description: 'Performance test',
  },
};

