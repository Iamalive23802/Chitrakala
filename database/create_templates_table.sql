-- Templates Table
-- This table stores template information for the image editing app

CREATE TABLE IF NOT EXISTS templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    category_slug VARCHAR(100) NOT NULL,
    description TEXT,
    file_format VARCHAR(50) NOT NULL DEFAULT 'png', -- 'png', 'mp4'
    aspect_ratio VARCHAR(20) NOT NULL DEFAULT '1:1', -- '1:1', '9:16'
    file_url TEXT NOT NULL, -- URL or path to the uploaded file
    file_name VARCHAR(255),
    file_size BIGINT, -- File size in bytes
    status VARCHAR(50) DEFAULT 'draft', -- 'active', 'draft', 'archived'
    created_by UUID, -- Admin user who created it
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Foreign key to categories
    CONSTRAINT fk_template_category FOREIGN KEY (category_slug) REFERENCES categories(slug) ON DELETE RESTRICT
);

-- Create index on category for faster filtering
CREATE INDEX IF NOT EXISTS idx_templates_category ON templates(category_slug);

-- Create index on status for filtering
CREATE INDEX IF NOT EXISTS idx_templates_status ON templates(status);

-- Create index on created_at for sorting
CREATE INDEX IF NOT EXISTS idx_templates_created_at ON templates(created_at DESC);

-- Add comment to table
COMMENT ON TABLE templates IS 'Stores template files and metadata for the image editing app';

