const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads', 'templates');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    // Generate unique filename: timestamp-originalname
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext);
    cb(null, `${name}-${uniqueSuffix}${ext}`);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow images and videos
    const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'video/mp4'];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only images (JPEG, PNG, GIF) and MP4 videos are allowed.'));
    }
  }
});

// Middleware
app.use(cors());
app.use(express.json());
// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// PostgreSQL connection pool
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'chitrakal',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
});

// Test database connection
pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('Database connection error:', err);
  } else {
    console.log('✅ Database connected successfully');
  }
});

// In-memory OTP storage (temporary, cleared on server restart)
const otpStore = new Map(); // phone -> { otp, expiresAt }

// Hardcoded OTPs for testing (remove in production)
// Note: OTPs must be 6 digits to match the frontend UI
const HARDCODED_OTPS = {
  '9876543210': '123456',
  '9876543211': '567890',
  '9876543212': '999999',
};

// Cleanup expired OTPs every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [phone, data] of otpStore.entries()) {
    if (data.expiresAt < now) {
      otpStore.delete(phone);
    }
  }
}, 5 * 60 * 1000);

// ==================== AUTH ROUTES ====================

// Sign Up
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { phone, password } = req.body;

    console.log('Signup request received:', { phone: phone ? `${phone.substring(0, 3)}***` : 'missing', hasPassword: !!password });

    if (!phone || !password) {
      console.log('Signup validation failed: missing phone or password');
      return res.status(400).json({ success: false, error: 'Phone and password required' });
    }

    // Validate phone number format (should be 10 digits)
    if (phone.length !== 10 || !/^\d+$/.test(phone)) {
      console.log('Signup validation failed: invalid phone format');
      return res.status(400).json({ success: false, error: 'Phone number must be 10 digits' });
    }

    // Check if phone already exists
    const existing = await pool.query(
      'SELECT id FROM profiles WHERE phone_number = $1',
      [phone]
    );

    if (existing.rows.length > 0) {
      console.log('Signup failed: phone number already registered');
      return res.status(400).json({ success: false, error: 'Phone number already registered' });
    }

    // Insert new user
    const result = await pool.query(
      `INSERT INTO profiles (phone_number, password, profile_complete)
       VALUES ($1, $2, false)
       RETURNING *`,
      [phone, password]
    );

    console.log('Signup successful for phone:', phone.substring(0, 3) + '***');
    res.json({ success: true, user: result.rows[0] });
  } catch (error) {
    console.error('Signup error:', error);
    // Check for database constraint violations
    if (error.code === '23505') { // Unique constraint violation
      return res.status(400).json({ success: false, error: 'Phone number already registered' });
    }
    res.status(500).json({ success: false, error: error.message || 'Internal server error' });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { phone, password } = req.body;

    if (!phone || !password) {
      return res.status(400).json({ success: false, error: 'Phone and password required' });
    }

    const result = await pool.query(
      'SELECT * FROM profiles WHERE phone_number = $1 AND password = $2',
      [phone, password]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ success: false, error: 'Invalid phone or password' });
    }

    const user = result.rows[0];

    // If user has completed profile, they can login directly (no OTP needed)
    // OTP is only required during initial signup/verification
    if (user.profile_complete) {
      return res.json({ success: true, user, requiresOTP: false });
    }

    // New users or incomplete profiles need OTP verification
    res.json({ success: true, user, requiresOTP: true });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Send OTP
app.post('/api/auth/send-otp', async (req, res) => {
  try {
    const { phone } = req.body;

    if (!phone) {
      return res.status(400).json({ success: false, error: 'Phone number required' });
    }

    const otp = HARDCODED_OTPS[phone] || '000000'; // Default to 6-digit OTP
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

    // Store OTP in memory
    otpStore.set(phone, { otp, expiresAt });

    console.log(`OTP for ${phone}: ${otp}`);
    res.json({ success: true });
  } catch (error) {
    console.error('Send OTP error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Verify OTP
app.post('/api/auth/verify-otp', async (req, res) => {
  try {
    const { phone, otp } = req.body;

    console.log('Verify OTP request received:', { 
      phone: phone ? `${phone.substring(0, 3)}***` : 'missing', 
      otpLength: otp ? otp.length : 0,
      otpPreview: otp ? `${otp.substring(0, 2)}****` : 'missing'
    });

    if (!phone || !otp) {
      console.log('Verify OTP validation failed: missing phone or OTP');
      return res.status(400).json({ success: false, error: 'Phone and OTP required' });
    }

    // Validate OTP format (should be 6 digits)
    if (otp.length !== 6 || !/^\d+$/.test(otp)) {
      console.log('Verify OTP validation failed: invalid OTP format');
      return res.status(400).json({ success: false, error: 'OTP must be 6 digits' });
    }

    // Get OTP from memory
    const otpData = otpStore.get(phone);

    if (!otpData) {
      console.log('Verify OTP failed: No OTP session found for phone:', phone.substring(0, 3) + '***');
      console.log('Available OTP sessions:', Array.from(otpStore.keys()).map(p => p.substring(0, 3) + '***'));
      return res.status(400).json({ success: false, error: 'No OTP session found. Please request a new OTP.' });
    }

    // Check if expired
    if (otpData.expiresAt < Date.now()) {
      console.log('Verify OTP failed: OTP expired');
      otpStore.delete(phone);
      return res.status(400).json({ success: false, error: 'OTP expired. Please request a new OTP.' });
    }

    // Check if OTP matches
    console.log('Comparing OTPs - Expected:', otpData.otp, 'Received:', otp);
    if (otpData.otp !== otp) {
      console.log('Verify OTP failed: OTP mismatch');
      return res.status(400).json({ success: false, error: 'Invalid OTP' });
    }

    // Get user profile
    const userResult = await pool.query(
      'SELECT * FROM profiles WHERE phone_number = $1',
      [phone]
    );

    if (userResult.rows.length === 0) {
      console.log('Verify OTP failed: User not found');
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    // Delete OTP after successful verification (one-time use)
    otpStore.delete(phone);
    console.log('OTP verified successfully for phone:', phone.substring(0, 3) + '***');

    res.json({ success: true, user: userResult.rows[0] });
  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({ success: false, error: error.message || 'Internal server error' });
  }
});

// Complete Profile
app.put('/api/auth/complete-profile', async (req, res) => {
  try {
    const { userId, ...profileData } = req.body;

    console.log('Complete profile request received:', {
      userId,
      profileData: {
        first_name: profileData.first_name,
        last_name: profileData.last_name,
        email: profileData.email,
        state: profileData.state,
        district: profileData.district,
        tahsil: profileData.tahsil,
        designation: profileData.designation,
        political_party: profileData.political_party,
      },
    });

    if (!userId) {
      return res.status(400).json({ success: false, error: 'User ID required' });
    }

    // Build dynamic update query to only update provided fields
    const updateFields = [];
    const values = [];
    let paramIndex = 1;

    // Only include fields that are provided (not undefined)
    if (profileData.first_name !== undefined) {
      updateFields.push(`first_name = $${paramIndex++}`);
      values.push(profileData.first_name || null);
    }
    if (profileData.middle_name !== undefined) {
      updateFields.push(`middle_name = $${paramIndex++}`);
      values.push(profileData.middle_name || null);
    }
    if (profileData.last_name !== undefined) {
      updateFields.push(`last_name = $${paramIndex++}`);
      values.push(profileData.last_name || null);
    }
    if (profileData.title !== undefined) {
      updateFields.push(`title = $${paramIndex++}`);
      values.push(profileData.title || null);
    }
    if (profileData.alternate_phone !== undefined) {
      updateFields.push(`alternate_phone = $${paramIndex++}`);
      values.push(profileData.alternate_phone || null);
    }
    if (profileData.category !== undefined) {
      updateFields.push(`category = $${paramIndex++}`);
      values.push(profileData.category || null);
    }
    if (profileData.language !== undefined) {
      updateFields.push(`language = $${paramIndex++}`);
      values.push(profileData.language || 'en');
    }
    if (profileData.email !== undefined) {
      updateFields.push(`email = $${paramIndex++}`);
      values.push(profileData.email || null);
    }
    if (profileData.state !== undefined) {
      updateFields.push(`state = $${paramIndex++}`);
      values.push(profileData.state || null);
    }
    if (profileData.district !== undefined) {
      updateFields.push(`district = $${paramIndex++}`);
      values.push(profileData.district || null);
    }
    if (profileData.tahsil !== undefined) {
      updateFields.push(`tahsil = $${paramIndex++}`);
      values.push(profileData.tahsil || null);
    }
    if (profileData.designation !== undefined) {
      updateFields.push(`designation = $${paramIndex++}`);
      values.push(profileData.designation || null);
    }
    if (profileData.political_party !== undefined) {
      updateFields.push(`political_party = $${paramIndex++}`);
      values.push(profileData.political_party || null);
    }

    // Always update updated_at
    updateFields.push(`updated_at = NOW()`);

    // Only set profile_complete to true if it's a new profile completion
    // For edits, keep the existing profile_complete status
    if (updateFields.length === 0) {
      return res.status(400).json({ success: false, error: 'No fields to update' });
    }

    values.push(userId);
    const whereClause = `WHERE id = $${paramIndex}`;

    const query = `UPDATE profiles
       SET ${updateFields.join(', ')}
       ${whereClause}
       RETURNING *`;

    console.log('Executing query:', query);
    console.log('With values:', values);

    const result = await pool.query(query, values);

    if (result.rows.length === 0) {
      console.log('Profile update failed: User not found');
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    console.log('Profile updated successfully:', {
      userId: result.rows[0].id,
      first_name: result.rows[0].first_name,
      email: result.rows[0].email,
      state: result.rows[0].state,
    });

    res.json({ success: true, user: result.rows[0] });
  } catch (error) {
    console.error('Complete profile error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get User Profile
app.get('/api/auth/profile/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const result = await pool.query(
      'SELECT * FROM profiles WHERE id = $1',
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    res.json({ success: true, user: result.rows[0] });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});


// ==================== ADMIN ROUTES ====================

// Get All Categories
app.get('/api/admin/categories', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, slug, description, icon, color, is_active, sort_order, created_at, updated_at FROM categories ORDER BY sort_order, name'
    );
    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create Category
app.post('/api/admin/categories', async (req, res) => {
  try {
    const { name, slug, description, icon, color, is_active, sort_order } = req.body;

    if (!name || !slug) {
      return res.status(400).json({ success: false, error: 'Name and slug are required' });
    }

    const result = await pool.query(
      `INSERT INTO categories (name, slug, description, icon, color, is_active, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [name, slug, description || null, icon || null, color || 'blue', is_active !== false, sort_order || 0]
    );

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Create category error:', error);
    if (error.code === '23505') { // Unique constraint violation
      return res.status(400).json({ success: false, error: 'Category with this name or slug already exists' });
    }
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update Category
app.put('/api/admin/categories/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, slug, description, icon, color, is_active, sort_order } = req.body;

    const updateFields = [];
    const values = [];
    let paramIndex = 1;

    if (name !== undefined) {
      updateFields.push(`name = $${paramIndex++}`);
      values.push(name);
    }
    if (slug !== undefined) {
      updateFields.push(`slug = $${paramIndex++}`);
      values.push(slug);
    }
    if (description !== undefined) {
      updateFields.push(`description = $${paramIndex++}`);
      values.push(description || null);
    }
    if (icon !== undefined) {
      updateFields.push(`icon = $${paramIndex++}`);
      values.push(icon || null);
    }
    if (color !== undefined) {
      updateFields.push(`color = $${paramIndex++}`);
      values.push(color);
    }
    if (is_active !== undefined) {
      updateFields.push(`is_active = $${paramIndex++}`);
      values.push(is_active);
    }
    if (sort_order !== undefined) {
      updateFields.push(`sort_order = $${paramIndex++}`);
      values.push(sort_order);
    }

    updateFields.push(`updated_at = NOW()`);
    values.push(id);

    if (updateFields.length === 0) {
      return res.status(400).json({ success: false, error: 'No fields to update' });
    }

    const query = `UPDATE categories SET ${updateFields.join(', ')} WHERE id = $${paramIndex} RETURNING *`;
    const result = await pool.query(query, values);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Category not found' });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Update category error:', error);
    if (error.code === '23505') {
      return res.status(400).json({ success: false, error: 'Category with this name or slug already exists' });
    }
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete Category
app.delete('/api/admin/categories/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query('DELETE FROM categories WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Category not found' });
    }

    res.json({ success: true, message: 'Category deleted successfully' });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== TEMPLATE ROUTES ====================

// Create Template (with file upload)
app.post('/api/admin/templates', upload.single('file'), async (req, res) => {
  try {
    const { name, category_slug, description, file_format, aspect_ratio } = req.body;

    if (!name || !category_slug || !file_format || !aspect_ratio) {
      // Delete uploaded file if validation fails
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(400).json({ success: false, error: 'Name, category, file format, and aspect ratio are required' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, error: 'File is required' });
    }

    // Verify category exists
    const categoryCheck = await pool.query('SELECT id FROM categories WHERE slug = $1 AND is_active = true', [category_slug]);
    if (categoryCheck.rows.length === 0) {
      // Delete uploaded file if category doesn't exist
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ success: false, error: 'Invalid or inactive category' });
    }

    // Construct file URL (relative to uploads directory)
    const fileUrl = `/uploads/templates/${req.file.filename}`;

    // Insert template into database
    const result = await pool.query(
      `INSERT INTO templates (name, category_slug, description, file_format, aspect_ratio, file_url, file_name, file_size, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        name,
        category_slug,
        description || null,
        file_format,
        aspect_ratio,
        fileUrl,
        req.file.originalname,
        req.file.size,
        'draft' // Default to draft status
      ]
    );

    console.log('Template created successfully:', result.rows[0].id);
    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Create template error:', error);
    // Delete uploaded file on error
    if (req.file) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (unlinkError) {
        console.error('Error deleting file:', unlinkError);
      }
    }
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get All Templates
app.get('/api/admin/templates', async (req, res) => {
  try {
    const { category, status, search } = req.query;
    
    let query = `
      SELECT 
        t.*,
        c.name as category_name,
        c.icon as category_icon,
        c.color as category_color
      FROM templates t
      LEFT JOIN categories c ON t.category_slug = c.slug
      WHERE 1=1
    `;
    const params = [];
    let paramIndex = 1;

    if (category && category !== 'all') {
      query += ` AND t.category_slug = $${paramIndex++}`;
      params.push(category);
    }

    if (status && status !== 'all') {
      query += ` AND t.status = $${paramIndex++}`;
      params.push(status);
    }

    if (search) {
      query += ` AND (t.name ILIKE $${paramIndex} OR t.description ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    query += ` ORDER BY t.created_at DESC`;

    const result = await pool.query(query, params);
    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Get templates error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get Single Template
app.get('/api/admin/templates/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT 
        t.*,
        c.name as category_name,
        c.icon as category_icon,
        c.color as category_color
       FROM templates t
       LEFT JOIN categories c ON t.category_slug = c.slug
       WHERE t.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Template not found' });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Get template error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update Template
app.put('/api/admin/templates/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category_slug, description, file_format, aspect_ratio, status } = req.body;

    const updateFields = [];
    const values = [];
    let paramIndex = 1;

    if (name !== undefined) {
      updateFields.push(`name = $${paramIndex++}`);
      values.push(name);
    }
    if (category_slug !== undefined) {
      updateFields.push(`category_slug = $${paramIndex++}`);
      values.push(category_slug);
    }
    if (description !== undefined) {
      updateFields.push(`description = $${paramIndex++}`);
      values.push(description || null);
    }
    if (file_format !== undefined) {
      updateFields.push(`file_format = $${paramIndex++}`);
      values.push(file_format);
    }
    if (aspect_ratio !== undefined) {
      updateFields.push(`aspect_ratio = $${paramIndex++}`);
      values.push(aspect_ratio);
    }
    if (status !== undefined) {
      updateFields.push(`status = $${paramIndex++}`);
      values.push(status);
    }

    updateFields.push(`updated_at = NOW()`);
    values.push(id);

    if (updateFields.length === 0) {
      return res.status(400).json({ success: false, error: 'No fields to update' });
    }

    const query = `UPDATE templates SET ${updateFields.join(', ')} WHERE id = $${paramIndex} RETURNING *`;
    const result = await pool.query(query, values);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Template not found' });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Update template error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete Template
app.delete('/api/admin/templates/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Get template to delete file
    const template = await pool.query('SELECT file_url FROM templates WHERE id = $1', [id]);
    
    if (template.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Template not found' });
    }

    // Delete file from filesystem
    if (template.rows[0].file_url) {
      const filePath = path.join(__dirname, template.rows[0].file_url);
      try {
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      } catch (fileError) {
        console.error('Error deleting file:', fileError);
        // Continue with database deletion even if file deletion fails
      }
    }

    // Delete from database
    await pool.query('DELETE FROM templates WHERE id = $1', [id]);

    res.json({ success: true, message: 'Template deleted successfully' });
  } catch (error) {
    console.error('Delete template error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== TEMPLATE ROUTES ====================

// Create Template (with file upload)
app.post('/api/admin/templates', upload.single('file'), async (req, res) => {
  try {
    const { name, category_slug, description, file_format, aspect_ratio } = req.body;

    if (!name || !category_slug || !file_format || !aspect_ratio) {
      // Delete uploaded file if validation fails
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(400).json({ success: false, error: 'Name, category, file format, and aspect ratio are required' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, error: 'File is required' });
    }

    // Verify category exists
    const categoryCheck = await pool.query('SELECT id FROM categories WHERE slug = $1 AND is_active = true', [category_slug]);
    if (categoryCheck.rows.length === 0) {
      // Delete uploaded file if category doesn't exist
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ success: false, error: 'Invalid or inactive category' });
    }

    // Construct file URL (relative to uploads directory)
    const fileUrl = `/uploads/templates/${req.file.filename}`;

    // Insert template into database
    const result = await pool.query(
      `INSERT INTO templates (name, category_slug, description, file_format, aspect_ratio, file_url, file_name, file_size, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        name,
        category_slug,
        description || null,
        file_format,
        aspect_ratio,
        fileUrl,
        req.file.originalname,
        req.file.size,
        'draft' // Default to draft status
      ]
    );

    console.log('Template created successfully:', result.rows[0].id);
    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Create template error:', error);
    // Delete uploaded file on error
    if (req.file) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (unlinkError) {
        console.error('Error deleting file:', unlinkError);
      }
    }
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get All Templates
app.get('/api/admin/templates', async (req, res) => {
  try {
    const { category, status, search } = req.query;
    
    let query = `
      SELECT 
        t.*,
        c.name as category_name,
        c.icon as category_icon,
        c.color as category_color
      FROM templates t
      LEFT JOIN categories c ON t.category_slug = c.slug
      WHERE 1=1
    `;
    const params = [];
    let paramIndex = 1;

    if (category && category !== 'all') {
      query += ` AND t.category_slug = $${paramIndex++}`;
      params.push(category);
    }

    if (status && status !== 'all') {
      query += ` AND t.status = $${paramIndex++}`;
      params.push(status);
    }

    if (search) {
      query += ` AND (t.name ILIKE $${paramIndex} OR t.description ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    query += ` ORDER BY t.created_at DESC`;

    const result = await pool.query(query, params);
    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Get templates error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Chitrakal API is running' });
});

// Export app for Vercel serverless functions
module.exports = app;

// Only start server if not in Vercel environment
if (process.env.VERCEL !== '1') {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📱 API endpoints available at http://localhost:${PORT}/api`);
  });
}

