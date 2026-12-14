-- name becomes the unique business key
ALTER TABLE [workflow].[applications] ADD CONSTRAINT [applications_name_key] UNIQUE ([name]);

-- drop the old code uniqueness + column
ALTER TABLE [workflow].[applications] DROP CONSTRAINT [applications_code_key];
ALTER TABLE [workflow].[applications] DROP COLUMN [code];
