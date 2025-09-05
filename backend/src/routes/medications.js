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
const medicationValidation = [
  body('name').isLength({ min: 1, max: 255 }).trim(),
  body('dosage').isLength({ min: 1, max: 100 }).trim(),
  body('dosageAmount').optional().isFloat({ min: 0 }),
  body('dosageUnit').optional().isLength({ max: 20 }),
  body('form').optional().isIn(['tablet', 'capsule', 'liquid', 'injection', 'cream', 'inhaler', 'patch']),
  body('frequency').isIn(['once_daily', 'twice_daily', 'three_times_daily', 'four_times_daily', 'as_needed', 'custom']),
  body('frequencyTimes').isArray().custom((value) => {
    return value.every(time => /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(time));
  }),
  body('route').optional().isIn(['oral', 'topical', 'injection', 'inhalation', 'sublingual', 'rectal']),
  body('indication').optional().isLength({ max: 500 }),
  body('prescriberName').optional().isLength({ max: 255 }),
  body('prescriptionDate').optional().isISO8601(),
  body('startDate').isISO8601(),
  body('endDate').optional().isISO8601(),
  body('refillsRemaining').optional().isInt({ min: 0 }),
  body('pharmacyName').optional().isLength({ max: 255 }),
  body('pharmacyPhone').optional().isLength({ max: 20 }),
  body('sideEffects').optional().isArray(),
  body('specialInstructions').optional().isLength({ max: 1000 }),
  body('foodInteractions').optional().isLength({ max: 500 })
];

const adherenceValidation = [
  body('medicationId').isUUID(),
  body('scheduledTime').isISO8601(),
  body('status').isIn(['taken', 'missed', 'skipped']),
  body('takenTime').optional().isISO8601(),
  body('notes').optional().isLength({ max: 500 })
];

// GET /medications - Get user's medications
router.get('/', [
  queryValidator('isActive').optional().isBoolean(),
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

    const { isActive = true, limit = 50, offset = 0 } = req.query;
    
    const result = await query(`
      SELECT id, name, dosage, dosage_amount, dosage_unit, form, frequency, frequency_times,
             route, indication, prescriber_name, prescription_date, start_date, end_date,
             refill_reminders, refills_remaining, pharmacy_name, pharmacy_phone,
             side_effects, special_instructions, food_interactions, is_active,
             image_url, created_at, updated_at
      FROM medications
      WHERE user_id = $1 AND is_active = $2
      ORDER BY created_at DESC
      LIMIT $3 OFFSET $4
    `, [req.user.id, isActive, limit, offset]);

    // Get total count
    const countResult = await query(`
      SELECT COUNT(*) as total
      FROM medications
      WHERE user_id = $1 AND is_active = $2
    `, [req.user.id, isActive]);

    res.json({
      medications: result.rows.map(row => ({
        id: row.id,
        name: row.name,
        dosage: row.dosage,
        dosageAmount: row.dosage_amount ? parseFloat(row.dosage_amount) : null,
        dosageUnit: row.dosage_unit,
        form: row.form,
        frequency: row.frequency,
        frequencyTimes: row.frequency_times,
        route: row.route,
        indication: row.indication,
        prescriberName: row.prescriber_name,
        prescriptionDate: row.prescription_date,
        startDate: row.start_date,
        endDate: row.end_date,
        refillReminders: row.refill_reminders,
        refillsRemaining: row.refills_remaining,
        pharmacyName: row.pharmacy_name,
        pharmacyPhone: row.pharmacy_phone,
        sideEffects: row.side_effects,
        specialInstructions: row.special_instructions,
        foodInteractions: row.food_interactions,
        isActive: row.is_active,
        imageUrl: row.image_url,
        createdAt: row.created_at,
        updatedAt: row.updated_at
      })),
      pagination: {
        total: parseInt(countResult.rows[0].total),
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: parseInt(offset) + parseInt(limit) < parseInt(countResult.rows[0].total)
      }
    });

  } catch (error) {
    logger.error('Get medications error:', error);
    res.status(500).json({
      error: 'Failed to get medications',
      message: 'An error occurred while fetching medications'
    });
  }
});

// POST /medications - Add new medication
router.post('/', medicationValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const medicationData = req.body;

    const result = await transaction(async (client) => {
      // Insert medication
      const medicationResult = await client.query(`
        INSERT INTO medications (
          user_id, name, dosage, dosage_amount, dosage_unit, form, frequency, frequency_times,
          route, indication, prescriber_name, prescription_date, start_date, end_date,
          refill_reminders, refills_remaining, pharmacy_name, pharmacy_phone,
          side_effects, special_instructions, food_interactions, image_url
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22)
        RETURNING *
      `, [
        req.user.id,
        medicationData.name,
        medicationData.dosage,
        medicationData.dosageAmount,
        medicationData.dosageUnit,
        medicationData.form,
        medicationData.frequency,
        medicationData.frequencyTimes,
        medicationData.route || 'oral',
        medicationData.indication,
        medicationData.prescriberName,
        medicationData.prescriptionDate,
        medicationData.startDate,
        medicationData.endDate,
        medicationData.refillReminders !== undefined ? medicationData.refillReminders : true,
        medicationData.refillsRemaining || 0,
        medicationData.pharmacyName,
        medicationData.pharmacyPhone,
        medicationData.sideEffects,
        medicationData.specialInstructions,
        medicationData.foodInteractions,
        medicationData.imageUrl
      ]);

      const medication = medicationResult.rows[0];

      // Create adherence schedule for the next 30 days
      const schedulePromises = [];
      const today = new Date();
      const endSchedule = new Date(today.getTime() + (30 * 24 * 60 * 60 * 1000)); // 30 days from now

      for (let date = new Date(today); date <= endSchedule; date.setDate(date.getDate() + 1)) {
        for (const time of medicationData.frequencyTimes) {
          const [hours, minutes] = time.split(':').map(Number);
          const scheduledDateTime = new Date(date);
          scheduledDateTime.setHours(hours, minutes, 0, 0);

          if (scheduledDateTime >= today) { // Only schedule future times
            schedulePromises.push(
              client.query(`
                INSERT INTO medication_adherence (user_id, medication_id, scheduled_time, status)
                VALUES ($1, $2, $3, 'scheduled')
              `, [req.user.id, medication.id, scheduledDateTime])
            );
          }
        }
      }

      await Promise.all(schedulePromises);

      return medication;
    });

    logger.info(`Medication added: ${medicationData.name} for user ${req.user.id}`);

    res.status(201).json({
      message: 'Medication added successfully',
      medication: {
        id: result.id,
        name: result.name,
        dosage: result.dosage,
        frequency: result.frequency,
        frequencyTimes: result.frequency_times,
        startDate: result.start_date,
        createdAt: result.created_at
      }
    });

  } catch (error) {
    logger.error('Add medication error:', error);
    res.status(500).json({
      error: 'Failed to add medication',
      message: 'An error occurred while adding the medication'
    });
  }
});

// PUT /medications/:id - Update medication
router.put('/:id', medicationValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { id } = req.params;
    const medicationData = req.body;

    // Check if medication belongs to user
    const existingMedication = await query(
      'SELECT id FROM medications WHERE id = $1 AND user_id = $2',
      [id, req.user.id]
    );

    if (existingMedication.rows.length === 0) {
      return res.status(404).json({
        error: 'Medication not found',
        message: 'The specified medication was not found'
      });
    }

    const result = await query(`
      UPDATE medications 
      SET name = $3, dosage = $4, dosage_amount = $5, dosage_unit = $6, form = $7,
          frequency = $8, frequency_times = $9, route = $10, indication = $11,
          prescriber_name = $12, prescription_date = $13, start_date = $14, end_date = $15,
          refill_reminders = $16, refills_remaining = $17, pharmacy_name = $18, pharmacy_phone = $19,
          side_effects = $20, special_instructions = $21, food_interactions = $22,
          image_url = $23, updated_at = NOW()
      WHERE id = $1 AND user_id = $2
      RETURNING *
    `, [
      id, req.user.id, medicationData.name, medicationData.dosage,
      medicationData.dosageAmount, medicationData.dosageUnit, medicationData.form,
      medicationData.frequency, medicationData.frequencyTimes, medicationData.route,
      medicationData.indication, medicationData.prescriberName, medicationData.prescriptionDate,
      medicationData.startDate, medicationData.endDate, medicationData.refillReminders,
      medicationData.refillsRemaining, medicationData.pharmacyName, medicationData.pharmacyPhone,
      medicationData.sideEffects, medicationData.specialInstructions, medicationData.foodInteractions,
      medicationData.imageUrl
    ]);

    res.json({
      message: 'Medication updated successfully',
      medication: result.rows[0]
    });

  } catch (error) {
    logger.error('Update medication error:', error);
    res.status(500).json({
      error: 'Failed to update medication',
      message: 'An error occurred while updating the medication'
    });
  }
});

// DELETE /medications/:id - Delete (deactivate) medication
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await query(
      'UPDATE medications SET is_active = false, updated_at = NOW() WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'Medication not found',
        message: 'The specified medication was not found'
      });
    }

    res.json({
      message: 'Medication deleted successfully'
    });

  } catch (error) {
    logger.error('Delete medication error:', error);
    res.status(500).json({
      error: 'Failed to delete medication',
      message: 'An error occurred while deleting the medication'
    });
  }
});

// GET /medications/schedule - Get medication schedule
router.get('/schedule', [
  queryValidator('date').optional().isISO8601(),
  queryValidator('period').optional().isIn(['day', 'week', 'month'])
], async (req, res) => {
  try {
    const { date = new Date().toISOString(), period = 'day' } = req.query;
    
    let dateFilter = '';
    const baseDate = new Date(date);
    
    switch (period) {
      case 'day':
        const startOfDay = new Date(baseDate);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(baseDate);
        endOfDay.setHours(23, 59, 59, 999);
        dateFilter = `scheduled_time >= '${startOfDay.toISOString()}' AND scheduled_time <= '${endOfDay.toISOString()}'`;
        break;
      case 'week':
        const startOfWeek = new Date(baseDate);
        startOfWeek.setDate(baseDate.getDate() - baseDate.getDay());
        startOfWeek.setHours(0, 0, 0, 0);
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        endOfWeek.setHours(23, 59, 59, 999);
        dateFilter = `scheduled_time >= '${startOfWeek.toISOString()}' AND scheduled_time <= '${endOfWeek.toISOString()}'`;
        break;
      case 'month':
        const startOfMonth = new Date(baseDate.getFullYear(), baseDate.getMonth(), 1);
        const endOfMonth = new Date(baseDate.getFullYear(), baseDate.getMonth() + 1, 0, 23, 59, 59, 999);
        dateFilter = `scheduled_time >= '${startOfMonth.toISOString()}' AND scheduled_time <= '${endOfMonth.toISOString()}'`;
        break;
    }

    const result = await query(`
      SELECT 
        ma.id,
        ma.scheduled_time,
        ma.taken_time,
        ma.status,
        ma.notes,
        m.name as medication_name,
        m.dosage,
        m.form,
        m.image_url
      FROM medication_adherence ma
      JOIN medications m ON ma.medication_id = m.id
      WHERE ma.user_id = $1 AND ${dateFilter} AND m.is_active = true
      ORDER BY ma.scheduled_time ASC
    `, [req.user.id]);

    res.json({
      schedule: result.rows.map(row => ({
        id: row.id,
        scheduledTime: row.scheduled_time,
        takenTime: row.taken_time,
        status: row.status,
        notes: row.notes,
        medication: {
          name: row.medication_name,
          dosage: row.dosage,
          form: row.form,
          imageUrl: row.image_url
        }
      })),
      period,
      date: baseDate.toISOString()
    });

  } catch (error) {
    logger.error('Get schedule error:', error);
    res.status(500).json({
      error: 'Failed to get medication schedule',
      message: 'An error occurred while fetching the medication schedule'
    });
  }
});

// POST /medications/adherence - Record medication adherence
router.post('/adherence', adherenceValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { medicationId, scheduledTime, status, takenTime, notes } = req.body;

    // Find the adherence record
    const existingRecord = await query(`
      SELECT ma.id 
      FROM medication_adherence ma
      JOIN medications m ON ma.medication_id = m.id
      WHERE ma.user_id = $1 AND ma.medication_id = $2 AND ma.scheduled_time = $3 AND m.is_active = true
    `, [req.user.id, medicationId, scheduledTime]);

    if (existingRecord.rows.length === 0) {
      return res.status(404).json({
        error: 'Adherence record not found',
        message: 'The specified adherence record was not found'
      });
    }

    const result = await query(`
      UPDATE medication_adherence
      SET status = $3, taken_time = $4, notes = $5, updated_at = NOW()
      WHERE id = $1 AND user_id = $2
      RETURNING *
    `, [existingRecord.rows[0].id, req.user.id, status, takenTime || (status === 'taken' ? new Date() : null), notes]);

    logger.info(`Medication adherence recorded: ${status} for user ${req.user.id}`);

    res.json({
      message: 'Adherence recorded successfully',
      adherence: {
        id: result.rows[0].id,
        scheduledTime: result.rows[0].scheduled_time,
        status: result.rows[0].status,
        takenTime: result.rows[0].taken_time,
        notes: result.rows[0].notes
      }
    });

  } catch (error) {
    logger.error('Record adherence error:', error);
    res.status(500).json({
      error: 'Failed to record adherence',
      message: 'An error occurred while recording medication adherence'
    });
  }
});

// GET /medications/adherence-stats - Get adherence statistics
router.get('/adherence-stats', [
  queryValidator('period').optional().isIn(['week', 'month', 'year']),
  queryValidator('medicationId').optional().isUUID()
], async (req, res) => {
  try {
    const { period = 'month', medicationId } = req.query;
    
    let dateFilter = '';
    switch (period) {
      case 'week':
        dateFilter = "scheduled_time >= NOW() - INTERVAL '7 days'";
        break;
      case 'month':
        dateFilter = "scheduled_time >= NOW() - INTERVAL '30 days'";
        break;
      case 'year':
        dateFilter = "scheduled_time >= NOW() - INTERVAL '365 days'";
        break;
    }

    let medicationFilter = '';
    const queryParams = [req.user.id];
    if (medicationId) {
      medicationFilter = 'AND ma.medication_id = $2';
      queryParams.push(medicationId);
    }

    const statsQuery = `
      SELECT 
        COUNT(*) as total_scheduled,
        COUNT(CASE WHEN ma.status = 'taken' THEN 1 END) as taken,
        COUNT(CASE WHEN ma.status = 'missed' THEN 1 END) as missed,
        COUNT(CASE WHEN ma.status = 'skipped' THEN 1 END) as skipped,
        COUNT(CASE WHEN ma.status = 'scheduled' THEN 1 END) as pending,
        ROUND(
          (COUNT(CASE WHEN ma.status = 'taken' THEN 1 END) * 100.0) / 
          NULLIF(COUNT(CASE WHEN ma.status IN ('taken', 'missed', 'skipped') THEN 1 END), 0), 
          2
        ) as adherence_percentage
      FROM medication_adherence ma
      JOIN medications m ON ma.medication_id = m.id
      WHERE ma.user_id = $1 AND ${dateFilter} ${medicationFilter} AND m.is_active = true
    `;

    const result = await query(statsQuery, queryParams);
    const stats = result.rows[0];

    res.json({
      period,
      stats: {
        totalScheduled: parseInt(stats.total_scheduled),
        taken: parseInt(stats.taken),
        missed: parseInt(stats.missed),
        skipped: parseInt(stats.skipped),
        pending: parseInt(stats.pending),
        adherencePercentage: parseFloat(stats.adherence_percentage) || 0
      }
    });

  } catch (error) {
    logger.error('Get adherence stats error:', error);
    res.status(500).json({
      error: 'Failed to get adherence statistics',
      message: 'An error occurred while fetching adherence statistics'
    });
  }
});

module.exports = router;