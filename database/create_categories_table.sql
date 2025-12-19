-- Categories Table
-- This table stores template categories that can be managed in the admin panel

CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) UNIQUE NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    icon VARCHAR(50), -- Material icon name
    color VARCHAR(50) DEFAULT 'blue', -- For badge colors: blue, purple, pink, green, etc.
    is_active BOOLEAN DEFAULT true,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index on slug for faster lookups
CREATE INDEX IF NOT EXISTS idx_categories_slug ON categories(slug);

-- Create index on is_active for filtering
CREATE INDEX IF NOT EXISTS idx_categories_active ON categories(is_active);

-- Insert default categories for image editing app
INSERT INTO categories (name, slug, description, icon, color, sort_order) VALUES
('Birthday Wishes', 'birthday', 'Birthday greeting templates and banners', 'cake', 'green', 1),
('Political Banners', 'political', 'Political campaign banners and posters', 'campaign', 'red', 2),
('Festival Banners', 'festival', 'Festival celebration banners and greetings', 'celebration', 'orange', 3),
('Corporate Events', 'corporate', 'Corporate event banners and invitations', 'business', 'blue', 4),
('Sales & Promotions', 'sales', 'Sales and promotional banners', 'local_offer', 'yellow', 5),
('Wedding Invitations', 'wedding', 'Wedding invitation cards and banners', 'favorite', 'pink', 6),
('Announcements', 'announcements', 'General announcement banners', 'campaign', 'purple', 7),
('Social Media Posts', 'social-media', 'Social media post templates', 'share', 'blue', 8)
ON CONFLICT (slug) DO NOTHING;

-- Add comment to table
COMMENT ON TABLE categories IS 'Stores template categories that can be managed in admin panel';

