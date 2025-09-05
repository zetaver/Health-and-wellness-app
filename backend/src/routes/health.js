const express = require('express');
const { body, query: queryValidator, validationResult } = require('express-validator');
const { query, transaction } = require('../config/database');
const { authenticateToken, requireOnboarding } = require('../middleware/auth');
const logger = require('../config/logger');

const router = express.Router();

// Apply auth middleware to all routes
router.use(authenticateToken);
router.use(requireOnboarding);

// Validation rules
const metricValidation = [
  body('metricType').isIn(['steps', 'sleep', 'weight', 'hydration', 'blood_pressure', 'heart_rate']),
  body('value').isFloat({ min: 0 }),
  body('secondaryValue').optional().isFloat({ min: 0 }),
  body('unit').isLength({ min: 1, max: 20 }),
  body('qualityRating').optional().isInt({ min: 1, max: 5 }),
  body('notes').optional().isLength({ max: 500 }),
  body('recordedAt').optional().isISO8601()
];

const goalValidation = [
  body('metricType').isIn(['steps', 'sleep', 'weight', 'hydration', 'blood_pressure', 'heart_rate']),
  body('targetValue').isFloat({ min: 0 }),
  body('unit').isLength({ min: 1, max: 20 })
];

// GET /health/metrics - Get user's health metrics
router.get('/metrics', [
  queryValidator('metricType').optional().isIn(['steps', 'sleep', 'weight', 'hydration', 'blood_pressure', 'heart_rate']),
  queryValidator('startDate').optional().isISO8601(),
  queryValidator('endDate').optional().isISO8601(),
  queryValidator('limit').optional().isInt({ min: 1, max: 100 }),
  queryValidator('offset').optional().isInt({ min: 0 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { metricType, startDate, endDate, limit = 50, offset = 0 } = req.query;
    
    let queryText = `
      SELECT id, metric_type, value, secondary_value, unit, quality_rating, notes, recorded_at, created_at
      FROM health_metrics
      WHERE user_id = $1
    `;
    
    const queryParams = [req.user.id];
    let paramCount = 1;

    if (metricType) {
      queryParams.push(metricType);
      queryText += ` AND metric_type = $${++paramCount}`;
    }

    if (startDate) {
      queryParams.push(startDate);
      queryText += ` AND recorded_at >= $${++paramCount}`;
    }

    if (endDate) {
      queryParams.push(endDate);
      queryText += ` AND recorded_at <= $${++paramCount}`;
    }

    queryText += ` ORDER BY recorded_at DESC LIMIT $${++paramCount} OFFSET $${++paramCount}`;
    queryParams.push(limit, offset);

    const result = await query(queryText, queryParams);

    // Get total count for pagination
    let countQuery = `
      SELECT COUNT(*) as total
      FROM health_metrics
      WHERE user_id = $1
    `;
    const countParams = [req.user.id];
    let countParamNum = 1;

    if (metricType) {
      countParams.push(metricType);
      countQuery += ` AND metric_type = $${++countParamNum}`;
    }
    if (startDate) {
      countParams.push(startDate);
      countQuery += ` AND recorded_at >= $${++countParamNum}`;
    }
    if (endDate) {
      countParams.push(endDate);
      countQuery += ` AND recorded_at <= $${++countParamNum}`;
    }

    const countResult = await query(countQuery, countParams);

    res.json({
      metrics: result.rows.map(row => ({
        id: row.id,
        metricType: row.metric_type,
        value: parseFloat(row.value),
        secondaryValue: row.secondary_value ? parseFloat(row.secondary_value) : null,
        unit: row.unit,
        qualityRating: row.quality_rating,
        notes: row.notes,
        recordedAt: row.recorded_at,
        createdAt: row.created_at
      })),
      pagination: {
        total: parseInt(countResult.rows[0].total),
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: parseInt(offset) + parseInt(limit) < parseInt(countResult.rows[0].total)
      }
    });

  } catch (error) {
    logger.error('Get metrics error:', error);
    res.status(500).json({
      error: 'Failed to get health metrics',
      message: 'An error occurred while fetching health metrics'
    });
  }
});

// POST /health/metrics - Add new health metric
router.post('/metrics', metricValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { metricType, value, secondaryValue, unit, qualityRating, notes, recordedAt } = req.body;

    const result = await query(`
      INSERT INTO health_metrics (user_id, metric_type, value, secondary_value, unit, quality_rating, notes, recorded_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id, metric_type, value, secondary_value, unit, quality_rating, notes, recorded_at, created_at
    `, [req.user.id, metricType, value, secondaryValue, unit, qualityRating, notes, recordedAt || new Date()]);

    const metric = result.rows[0];

    logger.info(`Health metric added: ${metricType} for user ${req.user.id}`);

    res.status(201).json({
      message: 'Health metric added successfully',
      metric: {
        id: metric.id,
        metricType: metric.metric_type,
        value: parseFloat(metric.value),
        secondaryValue: metric.secondary_value ? parseFloat(metric.secondary_value) : null,
        unit: metric.unit,
        qualityRating: metric.quality_rating,
        notes: metric.notes,
        recordedAt: metric.recorded_at,
        createdAt: metric.created_at
      }
    });

  } catch (error) {
    logger.error('Add metric error:', error);
    res.status(500).json({
      error: 'Failed to add health metric',
      message: 'An error occurred while adding the health metric'
    });
  }
});

// PUT /health/metrics/:id - Update health metric
router.put('/metrics/:id', metricValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { id } = req.params;
    const { metricType, value, secondaryValue, unit, qualityRating, notes, recordedAt } = req.body;

    // Check if metric belongs to user
    const existingMetric = await query(
      'SELECT id FROM health_metrics WHERE id = $1 AND user_id = $2',
      [id, req.user.id]
    );

    if (existingMetric.rows.length === 0) {
      return res.status(404).json({
        error: 'Metric not found',
        message: 'The specified health metric was not found'
      });
    }

    const result = await query(`
      UPDATE health_metrics 
      SET metric_type = $3, value = $4, secondary_value = $5, unit = $6, 
          quality_rating = $7, notes = $8, recorded_at = $9
      WHERE id = $1 AND user_id = $2
      RETURNING id, metric_type, value, secondary_value, unit, quality_rating, notes, recorded_at, created_at
    `, [id, req.user.id, metricType, value, secondaryValue, unit, qualityRating, notes, recordedAt || new Date()]);

    const metric = result.rows[0];

    res.json({
      message: 'Health metric updated successfully',
      metric: {
        id: metric.id,
        metricType: metric.metric_type,
        value: parseFloat(metric.value),
        secondaryValue: metric.secondary_value ? parseFloat(metric.secondary_value) : null,
        unit: metric.unit,
        qualityRating: metric.quality_rating,
        notes: metric.notes,
        recordedAt: metric.recorded_at,
        createdAt: metric.created_at
      }
    });

  } catch (error) {
    logger.error('Update metric error:', error);
    res.status(500).json({
      error: 'Failed to update health metric',
      message: 'An error occurred while updating the health metric'
    });
  }
});

// DELETE /health/metrics/:id - Delete health metric
router.delete('/metrics/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await query(
      'DELETE FROM health_metrics WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'Metric not found',
        message: 'The specified health metric was not found'
      });
    }

    res.json({
      message: 'Health metric deleted successfully'
    });

  } catch (error) {
    logger.error('Delete metric error:', error);
    res.status(500).json({
      error: 'Failed to delete health metric',
      message: 'An error occurred while deleting the health metric'
    });
  }
});

// GET /health/goals - Get user's health goals
router.get('/goals', async (req, res) => {
  try {
    const result = await query(`
      SELECT id, metric_type, target_value, unit, is_active, created_at, updated_at
      FROM health_metric_goals
      WHERE user_id = $1 AND is_active = true
      ORDER BY created_at DESC
    `, [req.user.id]);

    res.json({
      goals: result.rows.map(row => ({
        id: row.id,
        metricType: row.metric_type,
        targetValue: parseFloat(row.target_value),
        unit: row.unit,
        isActive: row.is_active,
        createdAt: row.created_at,
        updatedAt: row.updated_at
      }))
    });

  } catch (error) {
    logger.error('Get goals error:', error);
    res.status(500).json({
      error: 'Failed to get health goals',
      message: 'An error occurred while fetching health goals'
    });
  }
});

// POST /health/goals - Set or update health goal
router.post('/goals', goalValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { metricType, targetValue, unit } = req.body;

    const result = await query(`
      INSERT INTO health_metric_goals (user_id, metric_type, target_value, unit)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (user_id, metric_type)
      DO UPDATE SET target_value = $3, unit = $4, updated_at = NOW()
      RETURNING id, metric_type, target_value, unit, is_active, created_at, updated_at
    `, [req.user.id, metricType, targetValue, unit]);

    const goal = result.rows[0];

    res.json({
      message: 'Health goal updated successfully',
      goal: {
        id: goal.id,
        metricType: goal.metric_type,
        targetValue: parseFloat(goal.target_value),
        unit: goal.unit,
        isActive: goal.is_active,
        createdAt: goal.created_at,
        updatedAt: goal.updated_at
      }
    });

  } catch (error) {
    logger.error('Set goal error:', error);
    res.status(500).json({
      error: 'Failed to set health goal',
      message: 'An error occurred while setting the health goal'
    });
  }
});

// GET /health/summary - Get health metrics summary
router.get('/summary', [
  queryValidator('period').optional().isIn(['week', 'month', 'year']),
  queryValidator('metricTypes').optional().isString()
], async (req, res) => {
  try {
    const { period = 'week', metricTypes } = req.query;
    
    let dateFilter = '';
    switch (period) {
      case 'week':
        dateFilter = "recorded_at >= NOW() - INTERVAL '7 days'";
        break;
      case 'month':
        dateFilter = "recorded_at >= NOW() - INTERVAL '30 days'";
        break;
      case 'year':
        dateFilter = "recorded_at >= NOW() - INTERVAL '365 days'";
        break;
    }

    let metricFilter = '';
    if (metricTypes) {
      const types = metricTypes.split(',').map(type => `'${type}'`).join(',');
      metricFilter = `AND metric_type IN (${types})`;
    }

    const summaryQuery = `
      SELECT 
        metric_type,
        COUNT(*) as total_entries,
        AVG(value) as avg_value,
        MIN(value) as min_value,
        MAX(value) as max_value,
        MIN(recorded_at) as first_entry,
        MAX(recorded_at) as last_entry
      FROM health_metrics
      WHERE user_id = $1 AND ${dateFilter} ${metricFilter}
      GROUP BY metric_type
      ORDER BY metric_type
    `;

    const result = await query(summaryQuery, [req.user.id]);

    res.json({
      period,
      summary: result.rows.map(row => ({
        metricType: row.metric_type,
        totalEntries: parseInt(row.total_entries),
        averageValue: row.avg_value ? parseFloat(row.avg_value) : null,
        minValue: row.min_value ? parseFloat(row.min_value) : null,
        maxValue: row.max_value ? parseFloat(row.max_value) : null,
        firstEntry: row.first_entry,
        lastEntry: row.last_entry
      }))
    });

  } catch (error) {
    logger.error('Get summary error:', error);
    res.status(500).json({
      error: 'Failed to get health summary',
      message: 'An error occurred while fetching the health summary'
    });
  }
});

module.exports = router;