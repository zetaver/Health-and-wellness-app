const express = require('express');
const { query: queryValidator, validationResult } = require('express-validator');
const { query } = require('../config/database');
const { optionalAuth, authenticateToken } = require('../middleware/auth');
const logger = require('../config/logger');

const router = express.Router();

// GET /businesses - Get businesses (public endpoint with optional auth)
router.get('/', optionalAuth, [
  queryValidator('category').optional().isString(),
  queryValidator('search').optional().isString(),
  queryValidator('postcode').optional().isString(),
  queryValidator('rating').optional().isFloat({ min: 0, max: 5 }),
  queryValidator('verified').optional().isBoolean(),
  queryValidator('featured').optional().isBoolean(),
  queryValidator('limit').optional().isInt({ min: 1, max: 100 }),
  queryValidator('offset').optional().isInt({ min: 0 }),
  queryValidator('sortBy').optional().isIn(['name', 'rating', 'distance', 'created_at']),
  queryValidator('sortOrder').optional().isIn(['asc', 'desc'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const {
      category,
      search,
      postcode,
      rating,
      verified,
      featured,
      limit = 20,
      offset = 0,
      sortBy = 'name',
      sortOrder = 'asc'
    } = req.query;

    let queryText = `
      SELECT 
        b.id,
        b.name,
        b.description,
        b.phone,
        b.email,
        b.website_url,
        b.address_line1,
        b.address_line2,
        b.city,
        b.postcode,
        b.rating,
        b.total_reviews,
        b.verified,
        b.featured,
        b.operating_hours,
        b.amenities,
        b.specialties,
        b.profile_image_url,
        bc.name as category_name,
        bc.slug as category_slug,
        bc.icon_name as category_icon
      FROM businesses b
      JOIN business_categories bc ON b.category_id = bc.id
      WHERE b.is_active = true AND bc.is_active = true
    `;

    const queryParams = [];
    let paramCount = 0;

    // Add filters
    if (category) {
      queryParams.push(category);
      queryText += ` AND bc.slug = $${++paramCount}`;
    }

    if (search) {
      queryParams.push(`%${search.toLowerCase()}%`);
      queryText += ` AND (LOWER(b.name) LIKE $${++paramCount} OR LOWER(b.description) LIKE $${paramCount})`;
    }

    if (postcode) {
      queryParams.push(postcode);
      queryText += ` AND b.postcode = $${++paramCount}`;
    }

    if (rating) {
      queryParams.push(rating);
      queryText += ` AND b.rating >= $${++paramCount}`;
    }

    if (verified !== undefined) {
      queryParams.push(verified);
      queryText += ` AND b.verified = $${++paramCount}`;
    }

    if (featured !== undefined) {
      queryParams.push(featured);
      queryText += ` AND b.featured = $${++paramCount}`;
    }

    // Add sorting
    const sortColumn = sortBy === 'distance' ? 'b.name' : `b.${sortBy}`; // Distance sorting would need geo calculation
    queryText += ` ORDER BY ${sortColumn} ${sortOrder.toUpperCase()}`;

    // Add pagination
    queryParams.push(limit, offset);
    queryText += ` LIMIT $${++paramCount} OFFSET $${++paramCount}`;

    const result = await query(queryText, queryParams);

    // Get total count for pagination
    let countQuery = `
      SELECT COUNT(*) as total
      FROM businesses b
      JOIN business_categories bc ON b.category_id = bc.id
      WHERE b.is_active = true AND bc.is_active = true
    `;

    const countParams = [];
    let countParamNum = 0;

    // Apply same filters for count
    if (category) {
      countParams.push(category);
      countQuery += ` AND bc.slug = $${++countParamNum}`;
    }
    if (search) {
      countParams.push(`%${search.toLowerCase()}%`);
      countQuery += ` AND (LOWER(b.name) LIKE $${++countParamNum} OR LOWER(b.description) LIKE $${countParamNum})`;
    }
    if (postcode) {
      countParams.push(postcode);
      countQuery += ` AND b.postcode = $${++countParamNum}`;
    }
    if (rating) {
      countParams.push(rating);
      countQuery += ` AND b.rating >= $${++countParamNum}`;
    }
    if (verified !== undefined) {
      countParams.push(verified);
      countQuery += ` AND b.verified = $${++countParamNum}`;
    }
    if (featured !== undefined) {
      countParams.push(featured);
      countQuery += ` AND b.featured = $${++countParamNum}`;
    }

    const countResult = await query(countQuery, countParams);

    // Get user favorites if authenticated
    let favorites = [];
    if (req.user) {
      const favoritesResult = await query(
        'SELECT business_id FROM user_business_favorites WHERE user_id = $1',
        [req.user.id]
      );
      favorites = favoritesResult.rows.map(row => row.business_id);
    }

    res.json({
      businesses: result.rows.map(row => ({
        id: row.id,
        name: row.name,
        description: row.description,
        phone: row.phone,
        email: row.email,
        websiteUrl: row.website_url,
        address: {
          line1: row.address_line1,
          line2: row.address_line2,
          city: row.city,
          postcode: row.postcode
        },
        rating: row.rating ? parseFloat(row.rating) : 0,
        totalReviews: row.total_reviews,
        verified: row.verified,
        featured: row.featured,
        operatingHours: row.operating_hours,
        amenities: row.amenities || [],
        specialties: row.specialties || [],
        profileImageUrl: row.profile_image_url,
        category: {
          name: row.category_name,
          slug: row.category_slug,
          icon: row.category_icon
        },
        isFavorite: favorites.includes(row.id)
      })),
      pagination: {
        total: parseInt(countResult.rows[0].total),
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: parseInt(offset) + parseInt(limit) < parseInt(countResult.rows[0].total)
      },
      filters: {
        category,
        search,
        postcode,
        rating,
        verified,
        featured
      }
    });

  } catch (error) {
    logger.error('Get businesses error:', error);
    res.status(500).json({
      error: 'Failed to get businesses',
      message: 'An error occurred while fetching businesses'
    });
  }
});

// GET /businesses/categories - Get business categories
router.get('/categories', async (req, res) => {
  try {
    const result = await query(`
      SELECT 
        bc.id,
        bc.name,
        bc.slug,
        bc.description,
        bc.icon_name,
        COUNT(b.id) as business_count
      FROM business_categories bc
      LEFT JOIN businesses b ON bc.id = b.category_id AND b.is_active = true
      WHERE bc.is_active = true
      GROUP BY bc.id, bc.name, bc.slug, bc.description, bc.icon_name, bc.sort_order
      ORDER BY bc.sort_order, bc.name
    `);

    res.json({
      categories: result.rows.map(row => ({
        id: row.id,
        name: row.name,
        slug: row.slug,
        description: row.description,
        icon: row.icon_name,
        businessCount: parseInt(row.business_count)
      }))
    });

  } catch (error) {
    logger.error('Get categories error:', error);
    res.status(500).json({
      error: 'Failed to get categories',
      message: 'An error occurred while fetching business categories'
    });
  }
});

// GET /businesses/:id - Get single business
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await query(`
      SELECT 
        b.*,
        bc.name as category_name,
        bc.slug as category_slug,
        bc.icon_name as category_icon
      FROM businesses b
      JOIN business_categories bc ON b.category_id = bc.id
      WHERE b.id = $1 AND b.is_active = true
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'Business not found',
        message: 'The specified business was not found'
      });
    }

    const business = result.rows[0];

    // Check if user has favorited this business
    let isFavorite = false;
    if (req.user) {
      const favoriteResult = await query(
        'SELECT id FROM user_business_favorites WHERE user_id = $1 AND business_id = $2',
        [req.user.id, id]
      );
      isFavorite = favoriteResult.rows.length > 0;
    }

    res.json({
      business: {
        id: business.id,
        name: business.name,
        description: business.description,
        phone: business.phone,
        email: business.email,
        websiteUrl: business.website_url,
        address: {
          line1: business.address_line1,
          line2: business.address_line2,
          city: business.city,
          postcode: business.postcode
        },
        coordinates: {
          latitude: business.latitude ? parseFloat(business.latitude) : null,
          longitude: business.longitude ? parseFloat(business.longitude) : null
        },
        rating: business.rating ? parseFloat(business.rating) : 0,
        totalReviews: business.total_reviews,
        verified: business.verified,
        featured: business.featured,
        operatingHours: business.operating_hours,
        amenities: business.amenities || [],
        specialties: business.specialties || [],
        profileImageUrl: business.profile_image_url,
        galleryImages: business.gallery_images || [],
        category: {
          name: business.category_name,
          slug: business.category_slug,
          icon: business.category_icon
        },
        isFavorite,
        createdAt: business.created_at,
        updatedAt: business.updated_at
      }
    });

  } catch (error) {
    logger.error('Get business error:', error);
    res.status(500).json({
      error: 'Failed to get business',
      message: 'An error occurred while fetching the business'
    });
  }
});

// POST /businesses/:id/favorite - Add business to favorites
router.post('/:id/favorite', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if business exists
    const businessExists = await query(
      'SELECT id FROM businesses WHERE id = $1 AND is_active = true',
      [id]
    );

    if (businessExists.rows.length === 0) {
      return res.status(404).json({
        error: 'Business not found',
        message: 'The specified business was not found'
      });
    }

    // Add to favorites (ignore if already exists)
    await query(`
      INSERT INTO user_business_favorites (user_id, business_id)
      VALUES ($1, $2)
      ON CONFLICT (user_id, business_id) DO NOTHING
    `, [req.user.id, id]);

    logger.info(`Business favorited: ${id} by user ${req.user.id}`);

    res.json({
      message: 'Business added to favorites successfully'
    });

  } catch (error) {
    logger.error('Add favorite error:', error);
    res.status(500).json({
      error: 'Failed to add favorite',
      message: 'An error occurred while adding the business to favorites'
    });
  }
});

// DELETE /businesses/:id/favorite - Remove business from favorites
router.delete('/:id/favorite', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await query(
      'DELETE FROM user_business_favorites WHERE user_id = $1 AND business_id = $2 RETURNING id',
      [req.user.id, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'Favorite not found',
        message: 'This business is not in your favorites'
      });
    }

    res.json({
      message: 'Business removed from favorites successfully'
    });

  } catch (error) {
    logger.error('Remove favorite error:', error);
    res.status(500).json({
      error: 'Failed to remove favorite',
      message: 'An error occurred while removing the business from favorites'
    });
  }
});

// GET /businesses/user/favorites - Get user's favorite businesses
router.get('/user/favorites', authenticateToken, [
  queryValidator('limit').optional().isInt({ min: 1, max: 100 }),
  queryValidator('offset').optional().isInt({ min: 0 })
], async (req, res) => {
  try {
    const { limit = 20, offset = 0 } = req.query;

    const result = await query(`
      SELECT 
        b.id,
        b.name,
        b.description,
        b.phone,
        b.email,
        b.website_url,
        b.address_line1,
        b.address_line2,
        b.city,
        b.postcode,
        b.rating,
        b.total_reviews,
        b.verified,
        b.profile_image_url,
        bc.name as category_name,
        bc.slug as category_slug,
        bc.icon_name as category_icon,
        ubf.created_at as favorited_at
      FROM user_business_favorites ubf
      JOIN businesses b ON ubf.business_id = b.id
      JOIN business_categories bc ON b.category_id = bc.id
      WHERE ubf.user_id = $1 AND b.is_active = true
      ORDER BY ubf.created_at DESC
      LIMIT $2 OFFSET $3
    `, [req.user.id, limit, offset]);

    // Get total count
    const countResult = await query(`
      SELECT COUNT(*) as total
      FROM user_business_favorites ubf
      JOIN businesses b ON ubf.business_id = b.id
      WHERE ubf.user_id = $1 AND b.is_active = true
    `, [req.user.id]);

    res.json({
      favorites: result.rows.map(row => ({
        id: row.id,
        name: row.name,
        description: row.description,
        phone: row.phone,
        email: row.email,
        websiteUrl: row.website_url,
        address: {
          line1: row.address_line1,
          line2: row.address_line2,
          city: row.city,
          postcode: row.postcode
        },
        rating: row.rating ? parseFloat(row.rating) : 0,
        totalReviews: row.total_reviews,
        verified: row.verified,
        profileImageUrl: row.profile_image_url,
        category: {
          name: row.category_name,
          slug: row.category_slug,
          icon: row.category_icon
        },
        favoritedAt: row.favorited_at
      })),
      pagination: {
        total: parseInt(countResult.rows[0].total),
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: parseInt(offset) + parseInt(limit) < parseInt(countResult.rows[0].total)
      }
    });

  } catch (error) {
    logger.error('Get favorites error:', error);
    res.status(500).json({
      error: 'Failed to get favorites',
      message: 'An error occurred while fetching favorite businesses'
    });
  }
});

module.exports = router;