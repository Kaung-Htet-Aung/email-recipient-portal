-- Destructive one-time script: removes every existing email list and its
-- memberships so each application can be rebuilt with exactly the two fixed
-- codes: REQUEST_APPROVERS and CLAIM_APPROVERS.
-- Run manually against the SQL Server database after a backup. Not a Prisma
-- migration; prisma migrate is not used in this repo.
DELETE FROM [workflow].[email_list_recipients];
DELETE FROM [workflow].[email_lists];
