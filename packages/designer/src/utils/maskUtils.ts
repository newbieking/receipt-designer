export function maskValue(value: string): string {
  if (value.length < 8) {
    return value;
  }
  const prefix = value.slice(0, 3);
  const suffix = value.slice(-4);
  const masked = '*'.repeat(value.length - 7);
  return prefix + masked + suffix;
}
