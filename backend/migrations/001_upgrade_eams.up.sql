-- Up migration for EAMS upgrade

-- 1. Create organization_settings table
CREATE TABLE IF NOT EXISTS organization_settings (
    id INTEGER PRIMARY KEY DEFAULT 1,
    org_name VARCHAR(255) DEFAULT 'Enterprise EAMS',
    org_logo VARCHAR(255) DEFAULT '/uploads/logo/default-logo.png',
    time_zone VARCHAR(100) DEFAULT 'UTC',
    currency VARCHAR(20) DEFAULT 'USD',
    date_format VARCHAR(50) DEFAULT 'YYYY-MM-DD',
    language VARCHAR(50) DEFAULT 'en',
    backup_frequency VARCHAR(50) DEFAULT 'daily',
    export_format VARCHAR(50) DEFAULT 'json',
    import_history JSONB DEFAULT '[]'::jsonb,
    updated_at TIMESTAMP DEFAULT NOW(),
    CONSTRAINT one_row CHECK (id = 1)
);

-- Seed organization settings if empty
INSERT INTO organization_settings (id, org_name)
SELECT 1, 'Enterprise EAMS'
WHERE NOT EXISTS (SELECT 1 FROM organization_settings WHERE id = 1);

-- 2. Create user_settings table
CREATE TABLE IF NOT EXISTS user_settings (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    theme VARCHAR(50) DEFAULT 'system',
    notification_preferences JSONB DEFAULT '{"email": true, "push": true, "digest": false}'::jsonb,
    table_density VARCHAR(50) DEFAULT 'normal',
    default_dashboard_view VARCHAR(50) DEFAULT 'standard',
    updated_at TIMESTAMP DEFAULT NOW()
);

-- 3. Alter refresh_tokens to support session metadata
ALTER TABLE refresh_tokens ADD COLUMN IF NOT EXISTS ip_address VARCHAR(100);
ALTER TABLE refresh_tokens ADD COLUMN IF NOT EXISTS user_agent VARCHAR(255);

-- 4. Alter employee_skills to support proficiency & certification details
ALTER TABLE employee_skills ADD COLUMN IF NOT EXISTS proficiency VARCHAR(50) DEFAULT 'Intermediate';
ALTER TABLE employee_skills ADD COLUMN IF NOT EXISTS certification VARCHAR(255);

-- 5. Create salary_structures table
CREATE TABLE IF NOT EXISTS salary_structures (
    id SERIAL PRIMARY KEY,
    employee_id INTEGER UNIQUE NOT NULL REFERENCES employees(employee_id) ON DELETE CASCADE,
    basic_salary NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    hra NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    allowances NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    deductions NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- 6. Create payrolls table
CREATE TABLE IF NOT EXISTS payrolls (
    id SERIAL PRIMARY KEY,
    employee_id INTEGER NOT NULL REFERENCES employees(employee_id) ON DELETE CASCADE,
    month VARCHAR(7) NOT NULL, -- Format: YYYY-MM
    basic_salary NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    hra NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    allowances NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    bonus NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    incentives NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    deductions NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    net_salary NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    status VARCHAR(50) NOT NULL DEFAULT 'Generated', -- 'Generated', 'Processed'
    processed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    CONSTRAINT unique_employee_month UNIQUE (employee_id, month)
);

-- 7. Create payroll_audit_logs table
CREATE TABLE IF NOT EXISTS payroll_audit_logs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    username VARCHAR(100),
    action VARCHAR(100) NOT NULL,
    old_value JSONB,
    new_value JSONB,
    timestamp TIMESTAMP DEFAULT NOW(),
    ip_address VARCHAR(100)
);
