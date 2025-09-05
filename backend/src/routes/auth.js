const express = require('express');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const rateLimit = require('express-rate-limit');

const { query, transaction } = require('../config/database');
const { generateTokens, verifyRefreshToken, authenticateToken } = require('../middleware/auth');
const logger = require('../config/logger');

const router = express.Router();

// Rate limiting for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per windowMs for auth
  message: {
    error: 'Too many authentication attempts',
    message: 'Please try again later'
  }
});

// Validation rules
const registerValidation = [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }).matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/),
  body('firstName').isLength({ min: 2, max: 50 }).trim(),
  body('lastName').isLength({ min: 2, max: 50 }).trim(),
  body('postcode').isLength({ min: 5, max: 10 }).trim(),
  body('dateOfBirth').isISO8601()
];

const loginValidation = [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty()
];

// Register endpoint
router.post('/register', authLimiter, registerValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { email, password, firstName, lastName, postcode, dateOfBirth, phone, gender } = req.body;

    // Check if user already exists
    const existingUser = await query('SELECT id FROM users WHERE email = $1', [email]);
    if (existingUser.rows.length > 0) {
      return res.status(400).json({
        error: 'User already exists',
        message: 'An account with this email already exists'
      });
    }

    // Validate London postcode (basic validation)
    const londonPostcodeRegex = /^(E|EC|N|NW|SE|SW|W|WC)\d{1,2}\s?\d[A-Z]{2}$/i;
    if (!londonPostcodeRegex.test(postcode)) {
      return res.status(400).json({
        error: 'Invalid postcode',
        message: 'Currently only serving London postcodes'
      });
    }

    // Hash password
    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Create user in transaction
    const result = await transaction(async (client) => {
      // Insert user
      const userResult = await client.query(`
        INSERT INTO users (email, password_hash, first_name, last_name, phone, date_of_birth, gender, postcode)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING id, email, first_name, last_name, created_at
      `, [email, passwordHash, firstName, lastName, phone, dateOfBirth, gender, postcode]);

      const user = userResult.rows[0];

      // Create default user settings
      await client.query(`
        INSERT INTO user_settings (user_id)
        VALUES ($1)
      `, [user.id]);

      // Create default health metric goals
      const defaultGoals = [
        { metric_type: 'steps', target_value: 10000, unit: 'steps' },
        { metric_type: 'sleep', target_value: 8, unit: 'hours' },
        { metric_type: 'hydration', target_value: 2000, unit: 'ml' },
        { metric_type: 'weight', target_value: 70, unit: 'kg' }
      ];

      for (const goal of defaultGoals) {
        await client.query(`
          INSERT INTO health_metric_goals (user_id, metric_type, target_value, unit)
          VALUES ($1, $2, $3, $4)
        `, [user.id, goal.metric_type, goal.target_value, goal.unit]);
      }

      return user;
    });

    // Generate tokens
    const tokens = generateTokens(result.id);

    logger.info(`New user registered: ${email}`);

    res.status(201).json({
      message: 'Registration successful',
      user: {
        id: result.id,
        email: result.email,
        firstName: result.first_name,
        lastName: result.last_name
      },
      tokens
    });

  } catch (error) {
    logger.error('Registration error:', error);
    res.status(500).json({
      error: 'Registration failed',
      message: 'An error occurred during registration'
    });
  }
});

// Login endpoint
router.post('/login', authLimiter, loginValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { email, password } = req.body;

    // Get user with password
    const userResult = await query(`
      SELECT id, email, password_hash, first_name, last_name, onboarding_completed, 
             email_verified, last_login_at
      FROM users 
      WHERE email = $1
    `, [email]);

    if (userResult.rows.length === 0) {
      return res.status(401).json({
        error: 'Invalid credentials',
        message: 'Email or password is incorrect'
      });
    }

    const user = userResult.rows[0];

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({
        error: 'Invalid credentials',
        message: 'Email or password is incorrect'
      });
    }

    // Update last login
    await query('UPDATE users SET last_login_at = NOW() WHERE id = $1', [user.id]);

    // Generate tokens
    const tokens = generateTokens(user.id);

    logger.info(`User logged in: ${email}`);

    res.json({
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        onboardingCompleted: user.onboarding_completed,
        emailVerified: user.email_verified
      },
      tokens
    });

  } catch (error) {
    logger.error('Login error:', error);
    res.status(500).json({
      error: 'Login failed',
      message: 'An error occurred during login'
    });
  }
});

// Refresh token endpoint
router.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({
        error: 'Refresh token required',
        message: 'Please provide a valid refresh token'
      });
    }

    // Verify refresh token
    const decoded = verifyRefreshToken(refreshToken);

    // Check if user exists
    const userResult = await query(
      'SELECT id, email FROM users WHERE id = $1',
      [decoded.userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({
        error: 'Invalid refresh token',
        message: 'User not found'
      });
    }

    // Generate new tokens
    const tokens = generateTokens(decoded.userId);

    res.json({
      message: 'Tokens refreshed successfully',
      tokens
    });

  } catch (error) {
    logger.error('Token refresh error:', error);
    
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({
        error: 'Invalid refresh token',
        message: 'The provided refresh token is invalid or expired'
      });
    }

    res.status(500).json({
      error: 'Token refresh failed',
      message: 'An error occurred while refreshing tokens'
    });
  }
});

// Logout endpoint (optional - mainly for clearing client-side tokens)
router.post('/logout', authenticateToken, async (req, res) => {
  try {
    logger.info(`User logged out: ${req.user.email}`);
    
    res.json({
      message: 'Logout successful'
    });
  } catch (error) {
    logger.error('Logout error:', error);
    res.status(500).json({
      error: 'Logout failed',
      message: 'An error occurred during logout'
    });
  }
});

// Get current user endpoint
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const userResult = await query(`
      SELECT u.id, u.email, u.first_name, u.last_name, u.phone, u.date_of_birth,
             u.gender, u.postcode, u.height_cm, u.weight_kg, u.profile_image_url,
             u.onboarding_completed, u.email_verified, u.created_at, u.last_login_at,
             us.email_notifications, us.push_notifications, us.medication_reminders,
             us.health_insights, us.marketing_emails
      FROM users u
      LEFT JOIN user_settings us ON u.id = us.user_id
      WHERE u.id = $1
    `, [req.user.id]);

    if (userResult.rows.length === 0) {
      return res.status(404).json({
        error: 'User not found'
      });
    }

    const user = userResult.rows[0];

    res.json({
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        phone: user.phone,
        dateOfBirth: user.date_of_birth,
        gender: user.gender,
        postcode: user.postcode,
        height: user.height_cm,
        weight: user.weight_kg,
        profileImage: user.profile_image_url,
        onboardingCompleted: user.onboarding_completed,
        emailVerified: user.email_verified,
        createdAt: user.created_at,
        lastLoginAt: user.last_login_at,
        settings: {
          emailNotifications: user.email_notifications,
          pushNotifications: user.push_notifications,
          medicationReminders: user.medication_reminders,
          healthInsights: user.health_insights,
          marketingEmails: user.marketing_emails
        }
      }
    });

  } catch (error) {
    logger.error('Get user error:', error);
    res.status(500).json({
      error: 'Failed to get user information',
      message: 'An error occurred while fetching user data'
    });
  }
});

module.exports = router;