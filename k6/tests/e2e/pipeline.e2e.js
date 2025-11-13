/**
 * E2E Pipeline Test
 * Test toàn bộ flow: Create job → Poll status → Verify
 */

import { sleep } from 'k6';
import { testCreateUploadJob, samplePayload } from '../api/uploadJob.post.js';
import { testGetJobStatus } from '../api/jobStatus.get.js';
import { testVerifyVideo } from '../api/verify.post.js';
import { 
  e2ePipelineLatency, 
  jobCompletedCount, 
  activeJobs,
} from '../../libs/metrics.js';
import { config } from '../../libs/env.js';

/**
 * E2E Test: Full pipeline
 */
export function testFullPipeline() {
  const startTime = Date.now();
  
  // Step 1: Create upload job
  const job = testCreateUploadJob({
    ...samplePayload,
    videoUrl: `https://example.com/video-${__VU}-${__ITER}.mp4`,
  });
  
  if (!job || !job.id) {
    console.error('Failed to create job');
    return;
  }
  
  activeJobs.add(1);
  
  // Step 2: Poll job status until completed
  let status = '';
  let pollCount = 0;
  const maxPolls = 30;  // Tối đa 30 lần (30 * 2s = 60s)
  
  while (status !== 'Committed' && status !== 'Failed' && pollCount < maxPolls) {
    sleep(2);  // Poll mỗi 2 giây
    status = testGetJobStatus(job.id);
    pollCount++;
    
    if (!status) {
      console.error(`Failed to get status for job ${job.id}`);
      break;
    }
    
    // Log progress
    if (pollCount % 5 === 0) {
      console.log(`Job ${job.id}: ${status} (poll ${pollCount})`);
    }
  }
  
  activeJobs.add(-1);
  
  // Step 3: Verify nếu completed
  if (status === 'Committed') {
    jobCompletedCount.add(1);
    
    const verifyResult = testVerifyVideo({
      videoUrl: job.videoUrl,
      certificateHash: job.certificateHash,
    });
    
    if (verifyResult && verifyResult.verified) {
      console.log(`✓ Job ${job.id} verified successfully`);
    }
  } else {
    console.error(`Job ${job.id} failed or timeout: ${status}`);
  }
  
  // Record E2E latency
  const endTime = Date.now();
  const latency = endTime - startTime;
  e2ePipelineLatency.add(latency);
  
  console.log(`E2E Pipeline for job ${job.id}: ${latency}ms`);
}

/**
 * Default export cho k6
 */
export default function() {
  testFullPipeline();
  sleep(config.thinkTime);
}

