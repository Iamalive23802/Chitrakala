// Update Categories for Image Editing App
// Run this with: node database/update_categories_for_image_editing.js
// This will remove Email, PDF, UI categories and add image editing categories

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

async function updateCategories() {
  let client;
  
  try {
    console.log('🔄 Updating categories for image editing app...\n');
    
    // Connect to PostgreSQL
    client = await pool.connect();
    console.log('✅ Connected to database\n');

    // Delete old categories (Email, PDF, UI)
    console.log('🗑️  Removing old categories (Email, PDF, UI)...');
    const deleteResult = await client.query(
      `DELETE FROM categories WHERE slug IN ('email', 'pdf', 'ui')`
    );
    console.log(`✅ Removed ${deleteResult.rowCount} category/categories\n`);

    // Define new image editing categories
    const imageEditingCategories = [
      {
        name: 'Birthday Wishes',
        slug: 'birthday',
        description: 'Birthday greeting templates and banners',
        icon: 'cake',
        color: 'green',
        sort_order: 1
      },
      {
        name: 'Political Banners',
        slug: 'political',
        description: 'Political campaign banners and posters',
        icon: 'campaign',
        color: 'red',
        sort_order: 2
      },
      {
        name: 'Festival Banners',
        slug: 'festival',
        description: 'Festival celebration banners and greetings',
        icon: 'celebration',
        color: 'orange',
        sort_order: 3
      },
      {
        name: 'Corporate Events',
        slug: 'corporate',
        description: 'Corporate event banners and invitations',
        icon: 'business',
        color: 'blue',
        sort_order: 4
      },
      {
        name: 'Sales & Promotions',
        slug: 'sales',
        description: 'Sales and promotional banners',
        icon: 'local_offer',
        color: 'yellow',
        sort_order: 5
      },
      {
        name: 'Wedding Invitations',
        slug: 'wedding',
        description: 'Wedding invitation cards and banners',
        icon: 'favorite',
        color: 'pink',
        sort_order: 6
      },
      {
        name: 'Announcements',
        slug: 'announcements',
        description: 'General announcement banners',
        icon: 'campaign',
        color: 'purple',
        sort_order: 7
      },
      {
        name: 'Social Media Posts',
        slug: 'social-media',
        description: 'Social media post templates',
        icon: 'share',
        color: 'blue',
        sort_order: 8
      }
    ];

    // Update existing categories or insert new ones
    console.log('➕ Adding/updating image editing categories...\n');
    let addedCount = 0;
    let updatedCount = 0;

    for (const category of imageEditingCategories) {
      // Check if category exists
      const existing = await client.query(
        'SELECT id FROM categories WHERE slug = $1',
        [category.slug]
      );

      if (existing.rows.length > 0) {
        // Update existing category
        await client.query(
          `UPDATE categories 
           SET name = $1, description = $2, icon = $3, color = $4, sort_order = $5, updated_at = NOW()
           WHERE slug = $6`,
          [category.name, category.description, category.icon, category.color, category.sort_order, category.slug]
        );
        console.log(`   ✅ Updated: ${category.name}`);
        updatedCount++;
      } else {
        // Insert new category
        await client.query(
          `INSERT INTO categories (name, slug, description, icon, color, is_active, sort_order)
           VALUES ($1, $2, $3, $4, $5, true, $6)`,
          [category.name, category.slug, category.description, category.icon, category.color, category.sort_order]
        );
        console.log(`   ➕ Added: ${category.name}`);
        addedCount++;
      }
    }

    console.log(`\n✅ Categories update complete!`);
    console.log(`   Added: ${addedCount}`);
    console.log(`   Updated: ${updatedCount}\n`);

    // Show final categories
    console.log('📋 Final categories:');
    const finalCategories = await client.query(`
      SELECT name, slug, icon, color, is_active, sort_order
      FROM categories
      ORDER BY sort_order, name
    `);
    
    finalCategories.rows.forEach((cat, index) => {
      console.log(`   ${index + 1}. ${cat.name} (${cat.slug}) - ${cat.icon} - ${cat.color} - ${cat.is_active ? 'Active' : 'Inactive'}`);
    });

    client.release();
    await pool.end();

    console.log('\n🎉 Categories updated successfully for image editing app!\n');

  } catch (error) {
    console.error('\n❌ Error updating categories:');
    console.error(error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.error('\n💡 Make sure PostgreSQL is running.');
      console.error('   Try: brew services start postgresql (on Mac)');
    } else if (error.code === '28P01') {
      console.error('\n💡 Authentication failed. Check your database credentials in backend/.env');
    }
    
    if (client) client.release();
    await pool.end();
    process.exit(1);
  }
}

updateCategories();

