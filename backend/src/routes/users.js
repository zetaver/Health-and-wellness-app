const express = require('express');
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const { query, transaction } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const logger = require('../config/logger');

const router = express.Router();

// Apply auth middleware to all routes
router.use(authenticateToken);

// Validation rules
const profileUpdateValidation = [
  body('firstName').optional().isLength({ min: 2, max: 50 }).trim(),
  body('lastName').optional().isLength({ min: 2, max: 50 }).trim(),
  body('phone').optional().isLength({ max: 20 }),
  body('postcode').optional().isLength({ min: 5, max: 10 }).trim(),
  body('height').optional().isInt({ min: 100, max: 300 }),
  body('weight').optional().isFloat({ min: 30, max: 500 }),
  body('profileImage').optional().isURL()
];

const settingsUpdateValidation = [
  body('emailNotifications').optional().isBoolean(),
  body('pushNotifications').optional().isBoolean(),
  body('medicationReminders').optional().isBoolean(),
  body('healthInsights').optional().isBoolean(),
  body('marketingEmails').optional().isBoolean(),
  body('shareDataWithProviders').optional().isBoolean(),
  body('allowResearchParticipation').optional().isBoolean(),
  body('anonymousAnalytics').optional().isBoolean()
];

const passwordChangeValidation = [
  body('currentPassword').notEmpty(),
  body('newPassword').isLength({ min: 8 }).matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
];

// GET /users/profile - Get user profile
router.get('/profile', async (req, res) => {
  try {
    const result = await query(`
      SELECT 
        u.id, u.email, u.first_name, u.last_name, u.phone, u.date_of_birth,
        u.gender, u.postcode, u.height_cm, u.weight_kg, u.profile_image_url,
        u.onboarding_completed, u.email_verified, u.created_at, u.last_login_at,
        us.email_notifications, us.push_notifications, us.medication_reminders,
        us.health_insights, us.marketing_emails, us.data_sharing, us.public_profile,
        us.share_data_with_providers, us.allow_research_participation, us.anonymous_analytics
      FROM users u
      LEFT JOIN user_settings us ON u.id = us.user_id
      WHERE u.id = $1
    `, [req.user.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'User not found'
      });
    }

    const user = result.rows[0];

    // Get health goals
    const goalsResult = await query(`
      SELECT goal_type, goal_description, target_value, current_value, unit, target_date
      FROM user_health_goals
      WHERE user_id = $1 AND is_active = true
    `, [req.user.id]);

    res.json({
      profile: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        phone: user.phone,
        dateOfBirth: user.date_of_birth,
        gender: user.gender,
        postcode: user.postcode,
        height: user.height_cm,
        weight: user.weight_kg ? parseFloat(user.weight_kg) : null,
        profileImage: user.profile_image_url,
        onboardingCompleted: user.onboarding_completed,
        emailVerified: user.email_verified,
        joinDate: user.created_at,
        lastLogin: user.last_login_at,
        settings: {
          emailNotifications: user.email_notifications,
          pushNotifications: user.push_notifications,
          medicationReminders: user.medication_reminders,
          healthInsights: user.health_insights,
          marketingEmails: user.marketing_emails,
          dataSharing: user.data_sharing,
          publicProfile: user.public_profile,
          shareDataWithProviders: user.share_data_with_providers,
          allowResearchParticipation: user.allow_research_participation,
          anonymousAnalytics: user.anonymous_analytics
        },
        healthGoals: goalsResult.rows.map(goal => ({
          type: goal.goal_type,
          description: goal.goal_description,
          targetValue: goal.target_value ? parseFloat(goal.target_value) : null,
          currentValue: goal.current_value ? parseFloat(goal.current_value) : null,
          unit: goal.unit,
          targetDate: goal.target_date
        }))
      }
    });

  } catch (error) {
    logger.error('Get profile error:', error);
    res.status(500).json({
      error: 'Failed to get profile',
      message: 'An error occurred while fetching user profile'
    });
  }
});

// PUT /users/profile - Update user profile
router.put('/profile', profileUpdateValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const updates = req.body;
    const allowedFields = ['firstName', 'lastName', 'phone', 'postcode', 'height', 'weight', 'profileImage'];
    
    // Filter only allowed fields
    const filteredUpdates = {};
    for (const [key, value] of Object.entries(updates)) {
      if (allowedFields.includes(key) && value !== undefined) {
        // Map frontend field names to database column names
        const fieldMap = {
          firstName: 'first_name',
          lastName: 'last_name',
          profileImage: 'profile_image_url',
          height: 'height_cm',
          weight: 'weight_kg'
        };
        
        const dbField = fieldMap[key] || key;
        filteredUpdates[dbField] = value;
      }
    }

    if (Object.keys(filteredUpdates).length === 0) {
      return res.status(400).json({
        error: 'No valid fields to update'
      });
    }

    // Build dynamic update query
    const setClause = Object.keys(filteredUpdates)
      .map((field, index) => `${field} = $${index + 2}`)
      .join(', ');
    
    const values = [req.user.id, ...Object.values(filteredUpdates)];
    
    const result = await query(`
      UPDATE users 
      SET ${setClause}, updated_at = NOW()
      WHERE id = $1
      RETURNING id, email, first_name, last_name, phone, postcode, height_cm, weight_kg, profile_image_url, updated_at
    `, values);

    const user = result.rows[0];

    logger.info(`Profile updated for user ${req.user.id}`);

    res.json({
      message: 'Profile updated successfully',
      profile: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        phone: user.phone,
        postcode: user.postcode,
        height: user.height_cm,
        weight: user.weight_kg ? parseFloat(user.weight_kg) : null,
        profileImage: user.profile_image_url,
        updatedAt: user.updated_at
      }
    });

  } catch (error) {
    logger.error('Update profile error:', error);
    res.status(500).json({
      error: 'Failed to update profile',
      message: 'An error occurred while updating the profile'
    });
  }
});

// PUT /users/settings - Update user settings
router.put('/settings', settingsUpdateValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const updates = req.body;
    const allowedSettings = [
      'emailNotifications', 'pushNotifications', 'medicationReminders',
      'healthInsights', 'marketingEmails', 'shareDataWithProviders',
      'allowResearchParticipation', 'anonymousAnalytics'
    ];

    // Filter only allowed settings
    const filteredUpdates = {};
    for (const [key, value] of Object.entries(updates)) {
      if (allowedSettings.includes(key) && value !== undefined) {
        // Map frontend field names to database column names
        const fieldMap = {
          emailNotifications: 'email_notifications',
          pushNotifications: 'push_notifications',
          medicationReminders: 'medication_reminders',
          healthInsights: 'health_insights',
          marketingEmails: 'marketing_emails',
          shareDataWithProviders: 'share_data_with_providers',
          allowResearchParticipation: 'allow_research_participation',
          anonymousAnalytics: 'anonymous_analytics'
        };
        
        const dbField = fieldMap[key] || key;
        filteredUpdates[dbField] = value;
      }
    }

    if (Object.keys(filteredUpdates).length === 0) {
      return res.status(400).json({
        error: 'No valid settings to update'
      });
    }

    // Build dynamic update query
    const setClause = Object.keys(filteredUpdates)
      .map((field, index) => `${field} = $${index + 2}`)
      .join(', ');
    
    const values = [req.user.id, ...Object.values(filteredUpdates)];
    
    const result = await query(`
      UPDATE user_settings 
      SET ${setClause}, updated_at = NOW()
      WHERE user_id = $1
      RETURNING *
    `, values);

    if (result.rows.length === 0) {
      // Create settings if they don't exist
      await query(`
        INSERT INTO user_settings (user_id, ${Object.keys(filteredUpdates).join(', ')})
        VALUES ($1, ${Object.keys(filteredUpdates).map((_, i) => `$${i + 2}`).join(', ')})
      `, values);
    }

    logger.info(`Settings updated for user ${req.user.id}`);

    res.json({
      message: 'Settings updated successfully'
    });

  } catch (error) {
    logger.error('Update settings error:', error);
    res.status(500).json({
      error: 'Failed to update settings',
      message: 'An error occurred while updating settings'
    });
  }
});

// POST /users/change-password - Change password
router.post('/change-password', passwordChangeValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { currentPassword, newPassword } = req.body;

    // Get current password hash
    const userResult = await query(
      'SELECT password_hash FROM users WHERE id = $1',
      [req.user.id]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({
        error: 'User not found'
      });
    }

    // Verify current password
    const isValidPassword = await bcrypt.compare(currentPassword, userResult.rows[0].password_hash);
    if (!isValidPassword) {
      return res.status(400).json({
        error: 'Invalid current password',
        message: 'The current password you entered is incorrect'
      });
    }

    // Hash new password
    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12;
    const newPasswordHash = await bcrypt.hash(newPassword, saltRounds);

    // Update password
    await query(
      'UPDATE users SET password_hash = $1, password_changed_at = NOW(), updated_at = NOW() WHERE id = $2',
      [newPasswordHash, req.user.id]
    );

    logger.info(`Password changed for user ${req.user.id}`);

    res.json({
      message: 'Password changed successfully'
    });

  } catch (error) {
    logger.error('Change password error:', error);
    res.status(500).json({
      error: 'Failed to change password',
      message: 'An error occurred while changing the password'
    });
  }
});

// POST /users/export-data - Request data export
router.post('/export-data', async (req, res) => {
  try {
    // Check if there's already a pending export
    const existingExport = await query(`
      SELECT id, status, requested_at
      FROM data_export_requests
      WHERE user_id = $1 AND status IN ('pending', 'processing')
      ORDER BY requested_at DESC
      LIMIT 1
    `, [req.user.id]);

    if (existingExport.rows.length > 0) {
      return res.status(400).json({
        error: 'Export already in progress',
        message: 'You already have a data export request in progress'
      });
    }

    // Create new export request
    const result = await query(`
      INSERT INTO data_export_requests (user_id, request_type, status)
      VALUES ($1, 'full_export', 'pending')
      RETURNING id, request_type, status, requested_at
    `, [req.user.id]);

    const exportRequest = result.rows[0];

    logger.info(`Data export requested by user ${req.user.id}`);

    res.status(202).json({
      message: 'Data export request submitted successfully',
      export: {
        id: exportRequest.id,
        requestType: exportRequest.request_type,
        status: exportRequest.status,
        requestedAt: exportRequest.requested_at
      }
    });

  } catch (error) {
    logger.error('Data export error:', error);
    res.status(500).json({
      error: 'Failed to request data export',
      message: 'An error occurred while requesting data export'
    });
  }
});

// GET /users/export-history - Get data export history
router.get('/export-history', async (req, res) => {
  try {
    const result = await query(`
      SELECT id, request_type, status, file_url, file_size_bytes, 
             requested_at, completed_at, expires_at
      FROM data_export_requests
      WHERE user_id = $1
      ORDER BY requested_at DESC
      LIMIT 10
    `, [req.user.id]);

    res.json({
      exports: result.rows.map(row => ({
        id: row.id,
        requestType: row.request_type,
        status: row.status,
        fileUrl: row.file_url,
        fileSize: row.file_size_bytes,
        requestedAt: row.requested_at,
        completedAt: row.completed_at,
        expiresAt: row.expires_at
      }))
    });

  } catch (error) {
    logger.error('Get export history error:', error);
    res.status(500).json({
      error: 'Failed to get export history',
      message: 'An error occurred while fetching export history'
    });
  }
});

// DELETE /users/account - Delete user account
router.delete('/account', [
  body('confirmText').equals('DELETE')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Account deletion not confirmed',
        message: 'Please type "DELETE" to confirm account deletion'
      });
    }

    // Perform account deletion in transaction
    await transaction(async (client) => {
      // Log the deletion request
      await client.query(`
        INSERT INTO audit_logs (user_id, entity_type, action, old_values)
        VALUES ($1, 'user', 'account_deletion', $2)
      `, [req.user.id, JSON.stringify({ email: req.user.email })]);

      // Instead of actually deleting, we'll mark as deleted and anonymize data
      // This is safer for compliance and audit purposes
      await client.query(`
        UPDATE users 
        SET 
          email = 'deleted_' || id || '@example.com',
          first_name = 'Deleted',
          last_name = 'User',
          phone = NULL,
          profile_image_url = NULL,
          is_active = false,
          updated_at = NOW()
        WHERE id = $1
      `, [req.user.id]);

      // Delete or anonymize sensitive data as needed
      // For GDPR compliance, you might want to actually delete some data
      // This would depend on your specific requirements
    });

    logger.info(`Account deletion requested for user ${req.user.id}`);

    res.json({
      message: 'Account deletion initiated successfully'
    });

  } catch (error) {
    logger.error('Account deletion error:', error);
    res.status(500).json({
      error: 'Failed to delete account',
      message: 'An error occurred while deleting the account'
    });
  }
});

module.exports = router;