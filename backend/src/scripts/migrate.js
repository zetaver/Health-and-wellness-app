const fs = require('fs');
const path = require('path');
require('dotenv').config();

const { query } = require('../config/database');
const logger = require('../config/logger');

async function runMigration() {
  try {
    logger.info('Starting database migration...');

    // Read the schema file
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schemaSQL = fs.readFileSync(schemaPath, 'utf8');

    // Split the schema into individual statements
    const statements = schemaSQL
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

    logger.info(`Found ${statements.length} SQL statements to execute`);

    // Execute each statement
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      
      try {
        logger.debug(`Executing statement ${i + 1}/${statements.length}`);
        await query(statement);
      } catch (error) {
        // Some statements might fail if they already exist (like CREATE EXTENSION)
        if (error.message.includes('already exists')) {
          logger.warn(`Statement ${i + 1} skipped (already exists): ${error.message}`);
        } else {
          logger.error(`Error executing statement ${i + 1}:`, error.message);
          logger.debug('Failed statement:', statement);
          throw error;
        }
      }
    }

    logger.info('✅ Database migration completed successfully!');

  } catch (error) {
    logger.error('❌ Database migration failed:', error);
    process.exit(1);
  }
}

// Run migration if called directly
if (require.main === module) {
  runMigration()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = runMigration;