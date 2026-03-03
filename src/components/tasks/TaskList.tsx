import type { Task, TaskId } from '@/types';
import { TaskCard } from './TaskCard';
import { EmptyState } from './EmptyState';

interface TaskListProps {
  tasks: Task[];
  onEdit: (id: TaskId) => void;
  onAddTask?: () => void;
  hasFilters?: boolean;
}

export function TaskList({ tasks, onEdit, onAddTask, hasFilters }: TaskListProps) {
  if (tasks.length === 0) {
    return (
      <EmptyState
        type={hasFilters ? 'no-results' : 'no-tasks'}
        onAddTask={onAddTask}
      />
    );
  }

  return (
    <div className="space-y-2">
      {tasks.map((task) => (
        <TaskCard key={task.id} task={task} onEdit={onEdit} />
      ))}
    </div>
  );
}
