-- Deletes the remaining legacy lists the user asked to remove, plus their memberships.
-- Exact code match; leaves REQUEST_APPROVERS and CLAIM_APPROVERS per app untouched.
DELETE FROM [workflow].[email_list_recipients]
WHERE emailListId IN (
  SELECT id FROM [workflow].[email_lists]
  WHERE code IN ('HR_LEAVE_APPROVERS', 'MEDICAL_CLAIM_APPROVERS', 'MEDICAL_REQUEST_DOCTOR')
);

DELETE FROM [workflow].[email_lists]
WHERE code IN ('HR_LEAVE_APPROVERS', 'MEDICAL_CLAIM_APPROVERS', 'MEDICAL_REQUEST_DOCTOR');
