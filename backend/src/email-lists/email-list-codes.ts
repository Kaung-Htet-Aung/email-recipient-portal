export const EMAIL_LIST_CODES = ['REQUEST_APPROVERS', 'CLAIM_APPROVERS'] as const;

export type EmailListCode = (typeof EMAIL_LIST_CODES)[number];

export const EMAIL_LIST_CODE_LABELS: Record<EmailListCode, string> = {
  REQUEST_APPROVERS: 'Request Approvers',
  CLAIM_APPROVERS: 'Claim Approvers',
};

export function isEmailListCode(value: unknown): value is EmailListCode {
  return typeof value === 'string' && EMAIL_LIST_CODES.includes(value as EmailListCode);
}
