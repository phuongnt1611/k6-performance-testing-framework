/**
 * Allure Configuration
 * Configuration for Allure report generation
 */

module.exports = {
  // Output directory for Allure results
  resultsDir: './reports/allure-results',
  
  // Output directory for generated report
  reportDir: './reports/allure-report',
  
  // Report title
  reportName: 'Verifeyo Performance Test Report',
  
  // Clean results before new run
  clean: true,
  
  // Categories configuration
  categories: [
    {
      name: 'Performance Degradation',
      matchedStatuses: ['failed'],
      messageRegex: '.*p\\(95\\).*|.*p\\(99\\).*|.*duration.*',
    },
    {
      name: 'High Error Rate',
      matchedStatuses: ['failed'],
      messageRegex: '.*error.*|.*failed.*|.*rate.*',
    },
    {
      name: 'Threshold Violations',
      matchedStatuses: ['failed'],
      messageRegex: '.*threshold.*',
    },
    {
      name: 'Low Throughput',
      matchedStatuses: ['failed'],
      messageRegex: '.*throughput.*|.*rps.*|.*requests.*',
    },
  ],
  
  // Trend configuration (for history)
  trend: {
    enabled: true,
    historyDir: './reports/allure-history',
  },
};

