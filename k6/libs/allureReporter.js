/**
 * Allure Reporter for k6
 * Generate Allure-compatible test results
 */

import { randomUUID } from 'https://jslib.k6.io/k6-utils/1.4.0/index.js';

// Allure result builder
export class AllureReporter {
  constructor() {
    this.results = [];
    this.containers = [];
    this.testName = __ENV.TEST_NAME || 'k6-test';
    this.environment = __ENV.ENVIRONMENT || 'staging';
  }

  /**
   * Start a test case
   */
  startTest(name, description = '') {
    const uuid = randomUUID();
    const timestamp = Date.now();
    
    return {
      uuid: uuid,
      historyId: this.generateHistoryId(name),
      testCaseId: this.generateTestCaseId(name),
      name: name,
      fullName: `${this.testName}.${name}`,
      description: description,
      start: timestamp,
      labels: [
        { name: 'environment', value: this.environment },
        { name: 'framework', value: 'k6' },
        { name: 'language', value: 'javascript' },
      ],
      links: [],
      steps: [],
      attachments: [],
      parameters: [],
    };
  }

  /**
   * Stop a test case
   */
  stopTest(testCase, status = 'passed', statusDetails = null) {
    testCase.stop = Date.now();
    testCase.status = status;
    
    if (statusDetails) {
      testCase.statusDetails = statusDetails;
    }
    
    this.results.push(testCase);
    return testCase;
  }

  /**
   * Add a step to test case
   */
  addStep(testCase, name, status = 'passed') {
    const step = {
      name: name,
      status: status,
      start: Date.now(),
      stop: Date.now(),
    };
    
    testCase.steps.push(step);
    return step;
  }

  /**
   * Add an attachment
   */
  addAttachment(testCase, name, content, type = 'text/plain') {
    const attachment = {
      name: name,
      source: this.saveAttachment(content, type),
      type: type,
    };
    
    testCase.attachments.push(attachment);
    return attachment;
  }

  /**
   * Save attachment to file
   */
  saveAttachment(content, type) {
    const uuid = randomUUID();
    const extension = this.getExtensionForType(type);
    const filename = `${uuid}-attachment.${extension}`;
    
    // In k6, we can't write files during test
    // Return the filename for CI/CD to handle
    return filename;
  }

  /**
   * Get file extension for MIME type
   */
  getExtensionForType(type) {
    const map = {
      'text/plain': 'txt',
      'application/json': 'json',
      'text/html': 'html',
      'text/csv': 'csv',
      'image/png': 'png',
    };
    return map[type] || 'txt';
  }

  /**
   * Generate history ID for trend analysis
   */
  generateHistoryId(name) {
    // Simple hash function
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      const char = name.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash).toString();
  }

  /**
   * Generate test case ID
   */
  generateTestCaseId(name) {
    return `${this.testName}.${name}`;
  }

  /**
   * Generate Allure results from k6 summary data
   */
  generateFromSummary(data) {
    const results = [];
    
    // Create test container
    const container = this.createContainer(data);
    
    // Create test cases for each metric
    const metricsTest = this.createMetricsTest(data);
    results.push(metricsTest);
    
    // Create test case for thresholds
    const thresholdsTest = this.createThresholdsTest(data);
    results.push(thresholdsTest);
    
    // Create test case for checks
    const checksTest = this.createChecksTest(data);
    results.push(checksTest);
    
    return {
      container: container,
      results: results,
    };
  }

  /**
   * Create Allure container
   */
  createContainer(data) {
    return {
      uuid: randomUUID(),
      name: this.testName,
      children: [],
      befores: [],
      afters: [],
      start: data.state.testRunDurationMs ? Date.now() - data.state.testRunDurationMs : Date.now(),
      stop: Date.now(),
    };
  }

  /**
   * Create metrics test case
   */
  createMetricsTest(data) {
    const test = this.startTest('Performance Metrics', 'k6 performance test metrics');
    
    const metrics = data.metrics;
    
    // Add steps for key metrics
    if (metrics.http_req_duration) {
      const dur = metrics.http_req_duration;
      const status = dur['p(95)'] <= 500 ? 'passed' : 'failed';
      this.addStep(test, `HTTP Duration p95: ${dur['p(95)'].toFixed(2)}ms`, status);
    }
    
    if (metrics.http_req_failed) {
      const rate = metrics.http_req_failed.rate;
      const status = rate <= 0.01 ? 'passed' : 'failed';
      this.addStep(test, `HTTP Error Rate: ${(rate * 100).toFixed(2)}%`, status);
    }
    
    if (metrics.http_reqs) {
      this.addStep(test, `Total Requests: ${metrics.http_reqs.count}`, 'passed');
      this.addStep(test, `Throughput: ${metrics.http_reqs.rate.toFixed(2)} RPS`, 'passed');
    }
    
    // Add metrics as attachment
    this.addAttachment(test, 'metrics.json', JSON.stringify(metrics, null, 2), 'application/json');
    
    // Determine overall status
    const hasFailedSteps = test.steps.some(s => s.status === 'failed');
    const status = hasFailedSteps ? 'failed' : 'passed';
    
    return this.stopTest(test, status);
  }

  /**
   * Create thresholds test case
   */
  createThresholdsTest(data) {
    const test = this.startTest('Thresholds', 'k6 threshold validation');
    
    const thresholds = data.metrics;
    let allPassed = true;
    
    for (const [name, metric] of Object.entries(thresholds)) {
      if (metric.thresholds) {
        for (const [thresholdName, thresholdResult] of Object.entries(metric.thresholds)) {
          const status = thresholdResult.ok ? 'passed' : 'failed';
          if (!thresholdResult.ok) allPassed = false;
          
          this.addStep(test, `${name}: ${thresholdName}`, status);
        }
      }
    }
    
    return this.stopTest(test, allPassed ? 'passed' : 'failed');
  }

  /**
   * Create checks test case
   */
  createChecksTest(data) {
    const test = this.startTest('Checks', 'k6 check validations');
    
    const checks = data.metrics.checks;
    if (checks) {
      const passRate = checks.rate * 100;
      const status = passRate >= 100 ? 'passed' : 'failed';
      
      this.addStep(test, `Check Pass Rate: ${passRate.toFixed(2)}%`, status);
      this.addStep(test, `Total Checks: ${checks.passes + checks.fails}`, 'passed');
      this.addStep(test, `Passed: ${checks.passes}`, 'passed');
      if (checks.fails > 0) {
        this.addStep(test, `Failed: ${checks.fails}`, 'failed');
      }
      
      return this.stopTest(test, status);
    }
    
    return this.stopTest(test, 'passed');
  }

  /**
   * Export results for Allure
   */
  exportResults() {
    const allureData = {
      results: this.results,
      containers: this.containers,
    };
    
    return allureData;
  }
}

/**
 * Generate Allure report files from k6 summary
 * Returns object with file paths and contents for handleSummary()
 */
export function generateAllureReport(data) {
  const reporter = new AllureReporter();
  const allureData = reporter.generateFromSummary(data);
  
  const files = {};
  
  // Generate result files
  allureData.results.forEach((result, index) => {
    const filename = `reports/allure-results/${result.uuid}-result.json`;
    files[filename] = JSON.stringify(result, null, 2);
  });
  
  // Generate container file
  const containerFilename = `reports/allure-results/${allureData.container.uuid}-container.json`;
  files[containerFilename] = JSON.stringify(allureData.container, null, 2);
  
  // Generate environment properties
  files['reports/allure-results/environment.properties'] = generateEnvironmentProperties();
  
  // Generate categories
  files['reports/allure-results/categories.json'] = generateCategories();
  
  return files;
}

/**
 * Generate environment properties for Allure
 */
function generateEnvironmentProperties() {
  return `
Environment=${__ENV.ENVIRONMENT || 'staging'}
API_URL=${__ENV.API_URL || 'N/A'}
Test.Name=${__ENV.TEST_NAME || 'k6-test'}
k6.Version=${__ENV.K6_VERSION || 'N/A'}
Timestamp=${new Date().toISOString()}
`.trim();
}

/**
 * Generate categories for Allure
 */
function generateCategories() {
  return JSON.stringify([
    {
      name: 'Performance Issues',
      matchedStatuses: ['failed'],
      messageRegex: '.*duration.*',
    },
    {
      name: 'HTTP Errors',
      matchedStatuses: ['failed', 'broken'],
      messageRegex: '.*http.*',
    },
    {
      name: 'Threshold Violations',
      matchedStatuses: ['failed'],
      messageRegex: '.*threshold.*',
    },
  ], null, 2);
}

/**
 * Example usage in scenario file:
 * 
 * import { generateAllureReport } from '../libs/allureReporter.js';
 * 
 * export function handleSummary(data) {
 *   return {
 *     'stdout': textSummary(data),
 *     ...generateAllureReport(data)
 *   };
 * }
 */

