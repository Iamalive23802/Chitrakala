// Database Setup Script
// Run this with: node database/setup.js
// Make sure to run from project root or install pg globally

const fs = require('fs');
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
  database: 'postgres', // Connect to default database first
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
});

async function setupDatabase() {
  let client;
  
  try {
    console.log('🚀 Starting database setup...\n');
    
    // Connect to PostgreSQL
    client = await pool.connect();
    console.log('✅ Connected to PostgreSQL\n');

    // Check if database exists
    const dbCheck = await client.query(
      "SELECT 1 FROM pg_database WHERE datname = 'chitrakal'"
    );

    if (dbCheck.rows.length === 0) {
      console.log('📦 Creating database "chitrakal"...');
      await client.query('CREATE DATABASE chitrakal');
      console.log('✅ Database created\n');
    } else {
      console.log('✅ Database "chitrakal" already exists\n');
    }

    // Close connection to default database
    client.release();

    // Connect to chitrakal database
    const chitrakalPool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      database: 'chitrakal',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || '',
    });

    client = await chitrakalPool.connect();
    console.log('✅ Connected to chitrakal database\n');

    // Read and execute schema
    console.log('📝 Reading schema file...');
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    console.log('📝 Executing schema...\n');
    await client.query(schema);
    console.log('✅ Schema executed successfully\n');

    // Verify tables
    console.log('📊 Verifying tables...');
    const tables = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name = 'profiles'
      ORDER BY table_name
    `);

    console.log('\n✅ Tables created:');
    tables.rows.forEach(row => {
      console.log(`   - ${row.table_name}`);
    });

    // Check table structures
    console.log('\n📋 Table structure:');
    
    const profilesColumns = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns
      WHERE table_name = 'profiles'
      ORDER BY ordinal_position
    `);
    
    console.log('\n   profiles:');
    profilesColumns.rows.forEach(col => {
      console.log(`     - ${col.column_name} (${col.data_type})`);
    });

    console.log('\n📝 Note: OTP verification is handled in-memory by the backend server.');
    console.log('   No database table needed for OTP sessions.');

    client.release();
    await chitrakalPool.end();
    await pool.end();

    console.log('\n🎉 Database setup complete!');
    console.log('✅ Your database is ready to use.\n');

  } catch (error) {
    console.error('\n❌ Error setting up database:');
    console.error(error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.error('\n💡 Make sure PostgreSQL is running.');
      console.error('   Try: brew services start postgresql (on Mac)');
    } else if (error.code === '28P01') {
      console.error('\n💡 Authentication failed. Check your database credentials in backend/.env');
    } else if (error.message.includes('permission denied')) {
      console.error('\n💡 Permission denied. Make sure your PostgreSQL user has CREATE DATABASE privileges.');
    }
    
    if (client) client.release();
    await pool.end();
    process.exit(1);
  }
}

setupDatabase();

