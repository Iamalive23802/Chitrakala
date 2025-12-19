// Check Templates Script
// Run this with: node database/check_templates.js
// This will list all templates in the database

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

async function checkTemplates() {
  let client;
  
  try {
    console.log('🔍 Checking templates in database...\n');
    
    // Connect to PostgreSQL
    client = await pool.connect();
    console.log('✅ Connected to database\n');

    // Get all templates
    const result = await client.query(`
      SELECT 
        t.*,
        c.name as category_name,
        c.icon as category_icon,
        c.color as category_color
      FROM templates t
      LEFT JOIN categories c ON t.category_slug = c.slug
      ORDER BY t.created_at DESC
    `);

    if (result.rows.length === 0) {
      console.log('📭 No templates found in the database.\n');
    } else {
      console.log(`✅ Found ${result.rows.length} template(s):\n`);
      console.log('═'.repeat(80));
      
      result.rows.forEach((template, index) => {
        console.log(`\n📄 Template #${index + 1}:`);
        console.log(`   ID: ${template.id}`);
        console.log(`   Name: ${template.name}`);
        console.log(`   Category: ${template.category_name || template.category_slug} (${template.category_slug})`);
        console.log(`   Description: ${template.description || 'N/A'}`);
        console.log(`   Format: ${template.file_format}`);
        console.log(`   Aspect Ratio: ${template.aspect_ratio}`);
        console.log(`   File URL: ${template.file_url}`);
        console.log(`   File Name: ${template.file_name || 'N/A'}`);
        console.log(`   File Size: ${template.file_size ? (template.file_size / 1024).toFixed(2) + ' KB' : 'N/A'}`);
        console.log(`   Status: ${template.status}`);
        console.log(`   Created At: ${new Date(template.created_at).toLocaleString()}`);
        console.log(`   Updated At: ${new Date(template.updated_at).toLocaleString()}`);
        console.log('─'.repeat(80));
      });
    }

    client.release();
    await pool.end();

    console.log('\n✅ Template check complete!\n');

  } catch (error) {
    console.error('\n❌ Error checking templates:');
    console.error(error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.error('\n💡 Make sure PostgreSQL is running.');
      console.error('   Try: brew services start postgresql (on Mac)');
    } else if (error.code === '28P01') {
      console.error('\n💡 Authentication failed. Check your database credentials in backend/.env');
    } else if (error.message.includes('does not exist')) {
      console.error('\n💡 Templates table does not exist. Please run: node database/create_templates_table.js');
    }
    
    if (client) client.release();
    await pool.end();
    process.exit(1);
  }
}

checkTemplates();

