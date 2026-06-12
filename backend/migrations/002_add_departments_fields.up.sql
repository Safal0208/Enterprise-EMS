-- Up migration to add missing fields to departments table

ALTER TABLE departments ADD COLUMN IF NOT EXISTS code VARCHAR(50);
ALTER TABLE departments ADD COLUMN IF NOT EXISTS head VARCHAR(100);
ALTER TABLE departments ADD COLUMN IF NOT EXISTS location VARCHAR(255);
