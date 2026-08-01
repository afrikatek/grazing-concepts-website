export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function isoDate(date: Date): string {
  return date.toISOString().split('T')[0];
}
