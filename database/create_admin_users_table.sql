-- Admin Users Table
-- This table stores admin panel users (Super Admin, Admin, etc.)
-- Separate from profiles table which is for regular application users

CREATE TABLE IF NOT EXISTS admin_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password TEXT NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    role VARCHAR(50) NOT NULL DEFAULT 'admin', -- 'super_admin', 'admin', 'moderator'
    is_active BOOLEAN DEFAULT true,
    last_login TIMESTAMPTZ,
    profile_photo_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index on email for faster lookups
CREATE INDEX IF NOT EXISTS idx_admin_users_email ON admin_users(email);

-- Create index on role for role-based queries
CREATE INDEX IF NOT EXISTS idx_admin_users_role ON admin_users(role);

-- Add comment to table
COMMENT ON TABLE admin_users IS 'Stores admin panel users with roles and permissions';
COMMENT ON COLUMN admin_users.role IS 'User role: super_admin (full access), admin (standard admin), moderator (limited access)';

