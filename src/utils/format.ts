export function formatMoney(amount: number): string {
  if (Math.abs(amount) >= 1_000_000) {
    return '$' + (amount / 1_000_000).toFixed(1) + 'M';
  }
  if (Math.abs(amount) >= 10_000) {
    return '$' + (amount / 1_000).toFixed(1) + 'K';
  }
  return '$' + Math.round(amount).toLocaleString('en-US');
}

export function formatMoneyExact(amount: number): string {
  return '$' + Math.round(amount).toLocaleString('en-US');
}

export function formatPercent(value: number): string {
  return Math.round(value) + '%';
}

export function formatDay(day: number): string {
  const week = Math.ceil(day / 7);
  const dayOfWeek = ((day - 1) % 7) + 1;
  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return `Day ${day} (${dayNames[dayOfWeek - 1]}, Week ${week})`;
}

export function isWeekend(day: number): boolean {
  const dayOfWeek = ((day - 1) % 7) + 1;
  return dayOfWeek >= 6;
}
