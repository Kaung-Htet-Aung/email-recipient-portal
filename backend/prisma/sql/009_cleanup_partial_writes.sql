-- Remove rows written today (2026-11-09) by the failed (HTTP 500) insert requests.
-- All of these were committed before audit logging threw P2003; they are valid
-- business rows that were never recorded in audit_logs. Cleaning them so the user
-- can re-add cleanly after the audit fix.
DELETE FROM [workflow].[email_list_recipients]
WHERE [createdAt] >= '2026-11-09' AND [createdAt] < '2026-11-10';

DELETE FROM [workflow].[email_recipients]
WHERE [createdAt] >= '2026-11-09' AND [createdAt] < '2026-11-10';
