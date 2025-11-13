/**
 * POST /verify
 * Verify video on-chain
 */

import { client } from '../../libs/httpClient.js';
import { apiChecks } from '../../libs/checks.js';
import { verifySuccessRate } from '../../libs/metrics.js';

/**
 * Test verify video
 * 
 * @param {Object} payload - Request payload
 * @returns {Object} Verification result hoặc null
 */
export function testVerifyVideo(payload) {
  const res = client.post('/api/verify', payload, {
    tags: { name: 'VerifyVideo' },
    timeout: '60s',  // Verify có thể mất thời gian hơn
  });
  
  const passed = apiChecks(res, 200);
  verifySuccessRate.add(passed);
  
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

/**
 * Test verify certificate
 * 
 * @param {String} certificateHash - Certificate hash
 * @returns {Object} Verification result hoặc null
 */
export function testVerifyCertificate(certificateHash) {
  const res = client.post('/api/verify/certificate', 
    { certificateHash },
    { tags: { name: 'VerifyCertificate' } }
  );
  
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

/**
 * Sample payload
 */
export const samplePayload = {
  videoUrl: 'https://example.com/video.mp4',
  certificateHash: 'abc123...',
};

