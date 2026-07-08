/**
 * Formats a Date object or ISO string to a human-readable format.
 * Example: June 29, 2026
 */
export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  if (isNaN(d.getTime())) return 'Invalid Date';
  return d.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Formats a Date object or ISO string to time format.
 * Example: 10:20 AM
 */
export function formatTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  if (isNaN(d.getTime())) return 'Invalid Time';
  return d.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

/**
 * Formats a Date to a standard ISO date-only format (YYYY-MM-DD).
 */
export function formatIsoDate(date: Date = new Date()): string {
  return date.toISOString().split('T')[0];
}
