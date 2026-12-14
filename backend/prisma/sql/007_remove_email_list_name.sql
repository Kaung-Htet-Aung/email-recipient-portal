-- Removes the redundant `name` column from email_lists.
-- Names are now derived from fixed codes via EMAIL_LIST_CODE_LABELS.
ALTER TABLE [workflow].[email_lists] DROP COLUMN [name];
