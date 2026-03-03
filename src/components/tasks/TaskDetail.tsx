import { type TaskId, TaskStatus } from '@/types';
import { useTaskContext } from '@/context/TaskContext';
import { Modal } from '@/components/common/Modal';
import { DueDateIndicator } from '@/components/common/DueDateIndicator';
import { TagBadge } from '@/components/tags/TagBadge';
import { TaskSourceIndicator } from '@/components/adapters/TaskSourceIndicator';

interface TaskDetailProps {
  taskId: TaskId | null;
  isOpen: boolean;
  onClose: () => void;
}

function formatTimestamp(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function TaskDetail({ taskId, isOpen, onClose }: TaskDetailProps) {
  const { tasks, tags } = useTaskContext();
  const task = taskId ? tasks.find((t) => t.id === taskId) : undefined;

  if (!task) return null;

  const taskTags = task.tags
    .map((id) => tags.find((t) => t.id === id))
    .filter(Boolean) as typeof tags;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={task.title} size="lg">
      <div className="space-y-4">
        {task.description && (
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Description
            </h4>
            <p className="mt-1 whitespace-pre-wrap text-sm text-gray-700">
              {task.description}
            </p>
          </div>
        )}

        <div className="flex flex-wrap gap-4">
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Status
            </h4>
            <span className="mt-1 inline-block rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium capitalize text-gray-700">
              {task.status}
            </span>
          </div>

          {task.dueDate && (
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                Due Date
              </h4>
              <div className="mt-1">
                <DueDateIndicator dueDate={task.dueDate} />
              </div>
            </div>
          )}

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Source
            </h4>
            <div className="mt-1">
              <TaskSourceIndicator source={task.source} />
              {task.source === 'manual' && (
                <span className="text-xs text-gray-500">Manual</span>
              )}
            </div>
          </div>
        </div>

        {taskTags.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Tags
            </h4>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {taskTags.map((tag) => (
                <TagBadge key={tag.id} tag={tag} />
              ))}
            </div>
          </div>
        )}

        <div className="border-t border-gray-100 pt-3">
          <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-gray-400">
            <span>Created {formatTimestamp(task.createdAt)}</span>
            {task.completedAt && (
              <span>Completed {formatTimestamp(task.completedAt)}</span>
            )}
            {task.status === TaskStatus.Archived && task.archivedAt && (
              <span>Archived {formatTimestamp(task.archivedAt)}</span>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
