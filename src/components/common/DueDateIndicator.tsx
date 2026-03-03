import clsx from 'clsx';
import { classifyDueDate, formatDueDate, getDueDateColor } from '@/utils';
import { DueDateUrgency } from '@/types';

interface DueDateIndicatorProps {
  dueDate: string | null;
}

export function DueDateIndicator({ dueDate }: DueDateIndicatorProps) {
  if (!dueDate) return null;

  const urgency = classifyDueDate(dueDate);
  const color = getDueDateColor(urgency);
  const label = formatDueDate(dueDate);
  const isUrgent =
    urgency === DueDateUrgency.Overdue || urgency === DueDateUrgency.DueToday;

  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium',
        color,
      )}
    >
      <svg
        className="h-3.5 w-3.5"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.5}
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5"
        />
      </svg>
      {isUrgent && urgency === DueDateUrgency.Overdue && 'Overdue: '}
      {label}
    </span>
  );
}
