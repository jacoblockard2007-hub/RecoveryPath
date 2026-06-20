// src/utils/helpers.ts
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

export function formatDate(isoString: string): string {
  const d = new Date(isoString);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatTime(isoString: string): string {
  const d = new Date(isoString);
  return d.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatDateTime(isoString: string): string {
  return `${formatDate(isoString)} at ${formatTime(isoString)}`;
}

export function getRelativeTime(isoString: string): string {
  const now = new Date();
  const then = new Date(isoString);
  const diffMs = now.getTime() - then.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(isoString);
}

export const BREATHING_EXERCISES = [
  { name: 'Box Breathing', inhale: 4, hold: 4, exhale: 4, holdEmpty: 4, description: 'Inhale 4s, Hold 4s, Exhale 4s, Hold 4s' },
  { name: '4-7-8 Relaxing', inhale: 4, hold: 7, exhale: 8, holdEmpty: 0, description: 'Inhale 4s, Hold 7s, Exhale 8s' },
  { name: 'Calming', inhale: 4, hold: 2, exhale: 6, holdEmpty: 0, description: 'Inhale 4s, Hold 2s, Exhale 6s' },
];

export const MOTIVATIONAL_QUOTES = [
  "One day at a time. You've got this.",
  "Every moment of resistance is a victory.",
  "You are stronger than your cravings.",
  "Recovery is not a race. Take it one step at a time.",
  "The struggle you're in today is developing the strength you need for tomorrow.",
  "You didn't come this far to only come this far.",
  "Your future self will thank you for not giving in today.",
  "Cravings are temporary. Your strength is permanent.",
  "Every second you resist is proof of your courage.",
  "You are not defined by your past. You are defined by who you choose to be today.",
];
