import { createHash, randomBytes } from 'crypto';

export function sha256Hex(input: string): string {
  return createHash('sha256').update(input, 'utf8').digest('hex');
}

export function generateToken(bytes = 48): string {
  return randomBytes(bytes).toString('hex');
}
