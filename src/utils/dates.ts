import { DueDateUrgency } from '@/types';
import { DUE_SOON_DAYS, UPCOMING_DAYS } from '@/constants';

/** Parse an ISO date string as a local-midnight Date to avoid timezone drift. */
function parseLocalDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y!, m! - 1, d!);
}

export function classifyDueDate(dueDate: string | null): DueDateUrgency {
  if (!dueDate) return DueDateUrgency.NoDueDate;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const due = parseLocalDate(dueDate);
  const diffDays = Math.floor(
    (due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
  );
  if (diffDays < 0) return DueDateUrgency.Overdue;
  if (diffDays === 0) return DueDateUrgency.DueToday;
  if (diffDays <= DUE_SOON_DAYS) return DueDateUrgency.DueSoon;
  if (diffDays <= UPCOMING_DAYS) return DueDateUrgency.Upcoming;
  return DueDateUrgency.Later;
}

export function formatDueDate(iso: string): string {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const due = parseLocalDate(iso);
  const diffDays = Math.floor(
    (due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
  );

  if (diffDays < -1) return `${Math.abs(diffDays)} days ago`;
  if (diffDays === -1) return 'Yesterday';
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays <= 7) return `In ${diffDays} days`;

  return due.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function getDueDateColor(urgency: DueDateUrgency): string {
  switch (urgency) {
    case DueDateUrgency.Overdue:
      return 'text-red-600 bg-red-50';
    case DueDateUrgency.DueToday:
      return 'text-amber-700 bg-amber-50';
    case DueDateUrgency.DueSoon:
      return 'text-yellow-700 bg-yellow-50';
    case DueDateUrgency.Upcoming:
      return 'text-blue-600 bg-blue-50';
    case DueDateUrgency.Later:
      return 'text-gray-500 bg-gray-50';
    case DueDateUrgency.NoDueDate:
      return 'text-gray-400';
  }
}

export function isOverdue(iso: string): boolean {
  return classifyDueDate(iso) === DueDateUrgency.Overdue;
}
