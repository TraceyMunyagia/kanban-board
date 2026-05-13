/**
 * Utility functions for the Kanban board
 */

// Priority config
export const PRIORITIES = [
  { value: 'high',   label: 'High',   color: 'var(--accent-rose)',   dot: '🔴' },
  { value: 'medium', label: 'Medium', color: 'var(--accent-amber)',  dot: '🟡' },
  { value: 'low',    label: 'Low',    color: 'var(--accent-cyan)',   dot: '🟢' },
];

export const PRIORITY_COLORS = {
  high:   'var(--accent-rose)',
  medium: 'var(--accent-amber)',
  low:    'var(--accent-cyan)',
};

export const TAGS = [
  'Frontend', 'Backend', 'Design', 'DevOps', 'Testing', 'Docs', 'General', 'Bug', 'Feature',
];

/**
 * Format a date string into a human-readable relative time.
 */
export function formatRelativeDate(isoString) {
  if (!isoString) return '';
  const now  = new Date();
  const date = new Date(isoString);
  const diff = now - date; // ms

  const minutes = Math.floor(diff / 60_000);
  const hours   = Math.floor(diff / 3_600_000);
  const days    = Math.floor(diff / 86_400_000);

  if (minutes < 1)  return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours   < 24) return `${hours}h ago`;
  if (days    < 7)  return `${days}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/**
 * Clamp a number between min and max.
 */
export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/**
 * Generate a random pastel color (for user avatars, etc.)
 */
export function tagColor(tag) {
  const palette = {
    Frontend: '#4f7cff',
    Backend:  '#ff5f7e',
    Design:   '#9b7fff',
    DevOps:   '#00d4aa',
    Testing:  '#ffb347',
    Docs:     '#55a8ff',
    General:  '#8888a8',
    Bug:      '#ff5f7e',
    Feature:  '#00d4aa',
  };
  return palette[tag] || '#8888a8';
}
