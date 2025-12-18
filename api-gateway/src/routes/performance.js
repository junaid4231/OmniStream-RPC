import express from 'express';
import { getComparisonReport, getAllMetrics, clearMetrics } from '../utils/performanceComparison.js';

const router = express.Router();

/**
 * GET /api/performance/comparison
 * Get performance comparison report between REST and gRPC
 */
router.get('/comparison', (req, res) => {
  try {
    const report = getComparisonReport();
    res.json({
      success: true,
      report: report
    });
  } catch (error) {
    console.error('Error generating comparison report:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      details: error.message 
    });
  }
});

/**
 * GET /api/performance/metrics
 * Get all recorded performance metrics
 */
router.get('/metrics', (req, res) => {
  try {
    const metrics = getAllMetrics();
    res.json({
      success: true,
      metrics: metrics
    });
  } catch (error) {
    console.error('Error fetching metrics:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      details: error.message 
    });
  }
});

/**
 * POST /api/performance/clear
 * Clear all performance metrics
 */
router.post('/clear', (req, res) => {
  try {
    clearMetrics();
    res.json({
      success: true,
      message: 'Performance metrics cleared'
    });
  } catch (error) {
    console.error('Error clearing metrics:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      details: error.message 
    });
  }
});

export default router;

