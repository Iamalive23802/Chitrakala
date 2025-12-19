// Check Categories in Database
// Run this with: node database/check_categories.js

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

async function checkCategories() {
  let client;
  
  try {
    console.log('🔍 Checking categories in database...\n');
    
    // Connect to PostgreSQL
    client = await pool.connect();
    console.log('✅ Connected to database\n');

    // Check if categories table exists
    const tableCheck = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name = 'categories'
    `);

    if (tableCheck.rows.length === 0) {
      console.log('❌ Categories table does not exist!\n');
      console.log('💡 Run this command to create it:');
      console.log('   node database/create_categories.js\n');
      client.release();
      await pool.end();
      return;
    }

    console.log('✅ Categories table exists\n');

    // Get all categories
    const categories = await client.query(`
      SELECT 
        id,
        name,
        slug,
        description,
        icon,
        color,
        is_active,
        sort_order,
        created_at,
        updated_at
      FROM categories
      ORDER BY sort_order, name
    `);

    if (categories.rows.length === 0) {
      console.log('📭 No categories found in the database.\n');
      console.log('💡 The table exists but is empty.');
      console.log('   Run: node database/create_categories.js to add default categories\n');
    } else {
      console.log(`📊 Found ${categories.rows.length} category/categories:\n`);
      console.log('─'.repeat(80));
      
      categories.rows.forEach((cat, index) => {
        console.log(`\n${index + 1}. ${cat.name}`);
        console.log(`   Slug: ${cat.slug}`);
        console.log(`   Description: ${cat.description || '(none)'}`);
        console.log(`   Icon: ${cat.icon || '(none)'}`);
        console.log(`   Color: ${cat.color}`);
        console.log(`   Status: ${cat.is_active ? '✅ Active' : '❌ Inactive'}`);
        console.log(`   Sort Order: ${cat.sort_order}`);
        console.log(`   Created: ${new Date(cat.created_at).toLocaleString()}`);
        if (cat.updated_at) {
          console.log(`   Updated: ${new Date(cat.updated_at).toLocaleString()}`);
        }
      });
      
      console.log('\n' + '─'.repeat(80));
      
      // Summary
      const activeCount = categories.rows.filter(c => c.is_active).length;
      const inactiveCount = categories.rows.filter(c => !c.is_active).length;
      
      console.log(`\n📈 Summary:`);
      console.log(`   Total: ${categories.rows.length}`);
      console.log(`   Active: ${activeCount}`);
      console.log(`   Inactive: ${inactiveCount}\n`);
    }

    client.release();
    await pool.end();

  } catch (error) {
    console.error('\n❌ Error checking categories:');
    console.error(error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.error('\n💡 Make sure PostgreSQL is running.');
      console.error('   Try: brew services start postgresql (on Mac)');
    } else if (error.code === '28P01') {
      console.error('\n💡 Authentication failed. Check your database credentials in backend/.env');
    } else if (error.message.includes('does not exist')) {
      console.error('\n💡 Categories table does not exist.');
      console.error('   Run: node database/create_categories.js');
    }
    
    if (client) client.release();
    await pool.end();
    process.exit(1);
  }
}

checkCategories();

