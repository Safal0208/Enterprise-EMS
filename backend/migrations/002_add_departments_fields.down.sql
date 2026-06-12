-- Down migration to revert departments table changes

ALTER TABLE departments DROP COLUMN IF EXISTS code;
ALTER TABLE departments DROP COLUMN IF EXISTS head;
ALTER TABLE departments DROP COLUMN IF EXISTS location;
