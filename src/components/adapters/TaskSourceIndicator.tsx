import { TaskSource } from '@/types';
import clsx from 'clsx';

interface TaskSourceIndicatorProps {
  source: TaskSource;
}

const sourceConfig: Record<
  TaskSource,
  { label: string; icon: string; className: string } | null
> = {
  [TaskSource.Manual]: null,
  [TaskSource.Email]: {
    label: 'Email',
    icon: '\u2709',
    className: 'bg-sky-100 text-sky-700',
  },
  [TaskSource.Slack]: {
    label: 'Slack',
    icon: '#',
    className: 'bg-purple-100 text-purple-700',
  },
  [TaskSource.Document]: {
    label: 'Doc',
    icon: '\uD83D\uDCC4',
    className: 'bg-emerald-100 text-emerald-700',
  },
};

export function TaskSourceIndicator({ source }: TaskSourceIndicatorProps) {
  const config = sourceConfig[source];
  if (!config) return null;

  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium',
        config.className,
      )}
    >
      <span>{config.icon}</span>
      {config.label}
    </span>
  );
}
