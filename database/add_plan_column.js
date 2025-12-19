// Add Plan Column to Profiles Table
// Run this with: node database/add_plan_column.js
// This will add plan-related columns to differentiate between paid and free users

const path = require('path');

// Try to load pg from backend node_modules, or require it directly
let Pool;
try {
  Pool = require('pg').Pool;
} catch (e) {
  try {
    Pool = require('../backend/node_modules/pg').Pool;
  } catch (e2) {
    console.error('❌ pg module not found. Please run: cd backend && npm install');
    process.exit(1);
  }
}

// Load environment variables
try {
  require('dotenv').config({ path: path.join(__dirname, '../backend/.env') });
} catch (e) {
  console.log('⚠️  .env file not found, using defaults');
}

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'chitrakal',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
});

const columnsToAdd = [
  { 
    name: 'plan', 
    type: 'VARCHAR(50)', 
    defaultValue: "'free'",
    comment: 'User subscription plan: free, basic, premium, enterprise'
  },
  { 
    name: 'plan_status', 
    type: 'VARCHAR(50)', 
    defaultValue: "'active'",
    comment: 'Plan status: active, cancelled, expired, trial'
  },
  { 
    name: 'subscription_start_date', 
    type: 'TIMESTAMPTZ',
    comment: 'Date when subscription started'
  },
  { 
    name: 'subscription_end_date', 
    type: 'TIMESTAMPTZ',
    comment: 'Date when subscription ends (for paid plans)'
  },
  { 
    name: 'trial_end_date', 
    type: 'TIMESTAMPTZ',
    comment: 'Date when trial period ends'
  },
];

async function addPlanColumns() {
  let client;
  
  try {
    console.log('🚀 Adding plan columns to profiles table...\n');
    
    // Connect to PostgreSQL
    client = await pool.connect();
    console.log('✅ Connected to database\n');

    // Check which columns exist
    const existingColumns = await client.query(`
      SELECT column_name 
      FROM information_schema.columns
      WHERE table_name = 'profiles'
    `);
    
    const existingColumnNames = existingColumns.rows.map(row => row.column_name);
    console.log('📋 Existing columns:', existingColumnNames.join(', '), '\n');

    // Add missing columns
    let addedCount = 0;
    for (const column of columnsToAdd) {
      if (existingColumnNames.includes(column.name)) {
        console.log(`⏭️  Column "${column.name}" already exists, skipping...`);
      } else {
        console.log(`➕ Adding column "${column.name}"...`);
        
        let query = `ALTER TABLE profiles ADD COLUMN ${column.name} ${column.type}`;
        
        if (column.defaultValue) {
          query += ` DEFAULT ${column.defaultValue}`;
        }
        
        await client.query(query);
        
        // Add comment if provided
        if (column.comment) {
          await client.query(`
            COMMENT ON COLUMN profiles.${column.name} IS '${column.comment}'
          `);
        }
        
        console.log(`✅ Column "${column.name}" added successfully`);
        addedCount++;
      }
    }

    if (addedCount === 0) {
      console.log('\n✅ All columns already exist. No changes needed.');
    } else {
      console.log(`\n✅ Successfully added ${addedCount} column(s).`);
    }

    // Verify final structure
    console.log('\n📋 Updated table structure:');
    const finalColumns = await client.query(`
      SELECT column_name, data_type, column_default, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'profiles'
      AND column_name IN ('plan', 'plan_status', 'subscription_start_date', 'subscription_end_date', 'trial_end_date')
      ORDER BY ordinal_position
    `);
    
    if (finalColumns.rows.length > 0) {
      finalColumns.rows.forEach(col => {
        const nullable = col.is_nullable === 'YES' ? 'NULL' : 'NOT NULL';
        const defaultVal = col.column_default ? ` DEFAULT ${col.column_default}` : '';
        console.log(`   - ${col.column_name} (${col.data_type}) ${nullable}${defaultVal}`);
      });
    } else {
      console.log('   (No plan columns found)');
    }

    // Update existing users to have 'free' plan if plan column was just added
    if (addedCount > 0 && columnsToAdd.some(c => c.name === 'plan')) {
      console.log('\n🔄 Setting default plan for existing users...');
      const updateResult = await client.query(`
        UPDATE profiles 
        SET plan = 'free' 
        WHERE plan IS NULL
      `);
      console.log(`✅ Updated ${updateResult.rowCount} existing user(s) to 'free' plan`);
    }

    client.release();
    await pool.end();

    console.log('\n🎉 Plan columns migration complete!');
    console.log('✅ Your profiles table now supports subscription plans.\n');
    console.log('💡 Plan Types:');
    console.log('   - free: Free tier users');
    console.log('   - basic: Basic paid plan');
    console.log('   - premium: Premium paid plan');
    console.log('   - enterprise: Enterprise plan\n');
    console.log('💡 Plan Status:');
    console.log('   - active: Active subscription');
    console.log('   - cancelled: Subscription cancelled');
    console.log('   - expired: Subscription expired');
    console.log('   - trial: Trial period active\n');

  } catch (error) {
    console.error('\n❌ Error adding plan columns:');
    console.error(error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.error('\n💡 Make sure PostgreSQL is running.');
      console.error('   Try: brew services start postgresql (on Mac)');
    } else if (error.code === '28P01') {
      console.error('\n💡 Authentication failed. Check your database credentials in backend/.env');
    } else if (error.message.includes('does not exist')) {
      console.error('\n💡 Table "profiles" does not exist. Please run database setup first.');
    }
    
    if (client) client.release();
    await pool.end();
    process.exit(1);
  }
}

addPlanColumns();

