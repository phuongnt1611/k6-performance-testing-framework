/**
 * Custom Metrics
 * Define custom metrics for test
 */

import { Trend, Counter, Rate, Gauge } from 'k6/metrics';

/**
 * E2E Pipeline Latency
 * Measure time from job creation → committed
 */
export const e2ePipelineLatency = new Trend('e2e_pipeline_latency_ms', true);

/**
 * Queue Latency
 * Time message spends in queue
 */
export const queueLatency = new Trend('queue_latency_ms', true);

/**
 * Function Execution Time
 * Azure Function processing time
 */
export const functionExecutionTime = new Trend('function_execution_ms', true);

/**
 * Job Created Counter
 * Number of jobs created
 */
export const jobCreatedCount = new Counter('jobs_created');

/**
 * Job Completed Counter
 * Number of jobs completed
 */
export const jobCompletedCount = new Counter('jobs_completed');

/**
 * Verify Success Rate
 * Verification success rate
 */
export const verifySuccessRate = new Rate('verify_success_rate');

/**
 * IPFS Upload Time
 * Time to upload to IPFS
 */
export const ipfsUploadTime = new Trend('ipfs_upload_ms', true);

/**
 * Blockchain Commit Time
 * Time to commit to Polygon
 */
export const blockchainCommitTime = new Trend('blockchain_commit_ms', true);

/**
 * Active Jobs Gauge
 * Number of jobs being processed
 */
export const activeJobs = new Gauge('active_jobs');

/**
 * Helper: Record execution time
 */
export function recordExecutionTime(metric, startTime) {
  const duration = Date.now() - startTime;
  metric.add(duration);
  return duration;
}

/**
 * Helper: Calculate latency between 2 timestamps
 */
export function calculateLatency(startTime, endTime) {
  return endTime - startTime;
}

