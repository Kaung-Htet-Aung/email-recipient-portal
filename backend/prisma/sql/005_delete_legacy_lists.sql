-- Deletes ONLY the legacy lists the user asked to remove, plus their memberships.
-- Exact code match; MEDICAL_REQUEST_DOCTOR is intentionally left untouched.
DELETE FROM [workflow].[email_list_recipients]
WHERE emailListId IN (
  SELECT id FROM [workflow].[email_lists]
  WHERE code IN ('MEDICAL_REQUEST_DOCTO', 'HR_PAYROLL', 'HR_RECRUITMENT_APPROVERS')
);

DELETE FROM [workflow].[email_lists]
WHERE code IN ('MEDICAL_REQUEST_DOCTO', 'HR_PAYROLL', 'HR_RECRUITMENT_APPROVERS');
