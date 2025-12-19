// Create Templates Table Script
// Run this with: node database/create_templates_table.js
// This will create the templates table for storing template files

const path = require('path');
const fs = require('fs');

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

async function createTemplatesTable() {
  let client;
  
  try {
    console.log('🚀 Creating templates table...\n');
    
    // Connect to PostgreSQL
    client = await pool.connect();
    console.log('✅ Connected to database\n');

    // Read and execute SQL file
    const sqlPath = path.join(__dirname, 'create_templates_table.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');
    
    console.log('📝 Executing SQL...\n');
    await client.query(sql);
    console.log('✅ SQL executed successfully\n');

    // Verify table was created
    console.log('📊 Verifying table...');
    const tableCheck = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name = 'templates'
    `);

    if (tableCheck.rows.length > 0) {
      console.log('✅ templates table created successfully\n');
    } else {
      console.log('⚠️  Table creation may have failed\n');
    }

    // Show table structure
    console.log('📋 Table structure:');
    const columns = await client.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_name = 'templates'
      ORDER BY ordinal_position
    `);
    
    columns.rows.forEach(col => {
      const nullable = col.is_nullable === 'YES' ? 'NULL' : 'NOT NULL';
      const defaultVal = col.column_default ? ` DEFAULT ${col.column_default}` : '';
      console.log(`   - ${col.column_name} (${col.data_type}) ${nullable}${defaultVal}`);
    });

    // Check indexes
    console.log('\n📑 Indexes:');
    const indexes = await client.query(`
      SELECT indexname, indexdef
      FROM pg_indexes
      WHERE tablename = 'templates'
    `);
    
    indexes.rows.forEach(idx => {
      console.log(`   - ${idx.indexname}`);
    });

    client.release();
    await pool.end();

    console.log('\n🎉 Templates table setup complete!');
    console.log('✅ You can now create and store templates.\n');
    console.log('💡 Next steps:');
    console.log('   1. Create file upload directory (e.g., backend/uploads/templates)');
    console.log('   2. Add file upload handling in backend API');
    console.log('   3. Implement template creation endpoint\n');

  } catch (error) {
    console.error('\n❌ Error creating templates table:');
    console.error(error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.error('\n💡 Make sure PostgreSQL is running.');
      console.error('   Try: brew services start postgresql (on Mac)');
    } else if (error.code === '28P01') {
      console.error('\n💡 Authentication failed. Check your database credentials in backend/.env');
    } else if (error.message.includes('does not exist')) {
      console.error('\n💡 Categories table does not exist. Please run: node database/create_categories.js');
    }
    
    if (client) client.release();
    await pool.end();
    process.exit(1);
  }
}

createTemplatesTable();

