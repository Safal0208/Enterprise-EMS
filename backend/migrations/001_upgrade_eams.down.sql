-- Down migration for EAMS upgrade

DROP TABLE IF EXISTS payroll_audit_logs CASCADE;
DROP TABLE IF EXISTS payrolls CASCADE;
DROP TABLE IF EXISTS salary_structures CASCADE;
DROP TABLE IF EXISTS user_settings CASCADE;
DROP TABLE IF EXISTS organization_settings CASCADE;

ALTER TABLE refresh_tokens DROP COLUMN IF EXISTS ip_address;
ALTER TABLE refresh_tokens DROP COLUMN IF EXISTS user_agent;

ALTER TABLE employee_skills DROP COLUMN IF EXISTS proficiency;
ALTER TABLE employee_skills DROP COLUMN IF EXISTS certification;
