const fs = require('fs');
const path = require('path');
require('dotenv').config();

const { query } = require('../config/database');
const logger = require('../config/logger');

async function runSeeding() {
  try {
    logger.info('Starting database seeding...');

    // Check if data already exists
    const categoryCount = await query('SELECT COUNT(*) FROM business_categories');
    if (parseInt(categoryCount.rows[0].count) > 0) {
      logger.info('Database already contains seed data. Skipping seeding.');
      return;
    }

    // Read the seed file
    const seedPath = path.join(__dirname, 'seed.sql');
    const seedSQL = fs.readFileSync(seedPath, 'utf8');

    logger.info('Executing seed data...');

    // Execute the seed script
    await query(seedSQL);

    // Verify seeding
    const businessCount = await query('SELECT COUNT(*) FROM businesses');
    const categoryCountAfter = await query('SELECT COUNT(*) FROM business_categories');

    logger.info(`✅ Database seeding completed successfully!`);
    logger.info(`   - Categories created: ${categoryCountAfter.rows[0].count}`);
    logger.info(`   - Businesses created: ${businessCount.rows[0].count}`);

  } catch (error) {
    logger.error('❌ Database seeding failed:', error);
    process.exit(1);
  }
}

// Run seeding if called directly
if (require.main === module) {
  runSeeding()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = runSeeding;