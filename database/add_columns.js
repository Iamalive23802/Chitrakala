// Add Missing Columns Script
// Run this with: node database/add_columns.js
// This will add the missing profile columns (email, state, district, tahsil, designation, political_party)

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
  { name: 'email', type: 'text' },
  { name: 'state', type: 'text' },
  { name: 'district', type: 'text' },
  { name: 'tahsil', type: 'text' },
  { name: 'designation', type: 'text' },
  { name: 'political_party', type: 'text' },
];

async function addMissingColumns() {
  let client;
  
  try {
    console.log('🚀 Adding missing columns to profiles table...\n');
    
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
        await client.query(`ALTER TABLE profiles ADD COLUMN ${column.name} ${column.type}`);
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
    console.log('\n📋 Final table structure:');
    const finalColumns = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns
      WHERE table_name = 'profiles'
      ORDER BY ordinal_position
    `);
    
    finalColumns.rows.forEach(col => {
      console.log(`   - ${col.column_name} (${col.data_type})`);
    });

    client.release();
    await pool.end();

    console.log('\n🎉 Migration complete!');
    console.log('✅ Your database is ready to use.\n');

  } catch (error) {
    console.error('\n❌ Error adding columns:');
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

addMissingColumns();

