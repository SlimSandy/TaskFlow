import { useState } from 'react';
import type { Task } from '@/types';
import { useTaskContext } from '@/context/TaskContext';
import { DueDateIndicator } from '@/components/common/DueDateIndicator';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { TagBadge } from '@/components/tags/TagBadge';
import { Button } from '@/components/common/Button';

interface ArchiveCardProps {
  task: Task;
}

export function ArchiveCard({ task }: ArchiveCardProps) {
  const { restoreTask, deleteArchived, tags } = useTaskContext();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const taskTags = task.tags
    .map((id) => tags.find((t) => t.id === id))
    .filter(Boolean) as typeof tags;

  return (
    <>
      <div className="rounded-lg border border-gray-200 bg-white p-4 opacity-75">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-medium text-gray-700 line-through">
              {task.title}
            </h3>
            {task.description && (
              <p className="mt-1 line-clamp-2 text-sm text-gray-400">
                {task.description}
              </p>
            )}
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <DueDateIndicator dueDate={task.dueDate} />
              {taskTags.map((tag) => (
                <TagBadge key={tag.id} tag={tag} />
              ))}
            </div>
            <div className="mt-2 flex flex-wrap gap-x-4 text-xs text-gray-400">
              {task.completedAt && (
                <span>
                  Completed{' '}
                  {new Date(task.completedAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
              )}
              {task.archivedAt && (
                <span>
                  Archived{' '}
                  {new Date(task.archivedAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
              )}
            </div>
          </div>
          <div className="flex shrink-0 gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => restoreTask(task.id)}
            >
              Restore
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => setShowDeleteConfirm(true)}
            >
              Delete
            </Button>
          </div>
        </div>
      </div>
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={() => deleteArchived(task.id)}
        title="Delete Permanently"
        message={`Are you sure you want to permanently delete "${task.title}"? This cannot be undone.`}
        confirmLabel="Delete permanently"
        variant="danger"
      />
    </>
  );
}
