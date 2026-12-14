const UNITS: Record<'s' | 'm' | 'h' | 'd', number> = {
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
  d: 24 * 60 * 60 * 1000,
};

export function durationToMs(value: string): number {
  const match = /^(\d+)([smhd])$/.exec(value.trim());
  if (!match) {
    return Number(value) || 0;
  }
  const unit = match[2] as 's' | 'm' | 'h' | 'd';
  return Number(match[1]) * UNITS[unit];
}

export function isAfterNow(date: Date): boolean {
  return date.getTime() > Date.now();
}