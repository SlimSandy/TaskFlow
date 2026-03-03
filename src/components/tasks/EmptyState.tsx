import { Button } from '@/components/common/Button';

interface EmptyStateProps {
  type: 'no-tasks' | 'no-results';
  onAddTask?: () => void;
}

export function EmptyState({ type, onAddTask }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 px-6 py-16 text-center">
      <div className="mb-4 text-5xl">
        {type === 'no-tasks' ? '\u2705' : '\uD83D\uDD0D'}
      </div>
      <h3 className="text-lg font-semibold text-gray-900">
        {type === 'no-tasks' ? 'No tasks yet' : 'No matching tasks'}
      </h3>
      <p className="mt-1 text-sm text-gray-500">
        {type === 'no-tasks'
          ? 'Create your first task to get started.'
          : 'Try adjusting your search or filters.'}
      </p>
      {type === 'no-tasks' && onAddTask && (
        <Button className="mt-4" onClick={onAddTask}>
          Add your first task
        </Button>
      )}
    </div>
  );
}
