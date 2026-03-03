import { useState, useCallback, useRef, useEffect } from 'react';
import { type Task, type TaskId, TaskStatus } from '@/types';
import { classifyDueDate, getDueDateColor } from '@/utils';
import { useTaskContext } from '@/context/TaskContext';
import { DueDateIndicator } from '@/components/common/DueDateIndicator';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { CelebrationOverlay } from '@/components/common/CelebrationOverlay';
import { TagBadge } from '@/components/tags/TagBadge';
import { TaskSourceIndicator } from '@/components/adapters/TaskSourceIndicator';
import clsx from 'clsx';

const AUTO_ARCHIVE_DELAY = 2000;

interface TaskCardProps {
  task: Task;
  onEdit: (id: TaskId) => void;
}

export function TaskCard({ task, onEdit }: TaskCardProps) {
  const { toggleComplete, deleteTask, archiveTask, tags } = useTaskContext();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const archiveTimerRef = useRef<ReturnType<typeof setTimeout>>();
  const isCompleted = task.status === TaskStatus.Completed;

  // Clean up timer on unmount
  useEffect(() => {
    return () => {
      if (archiveTimerRef.current) clearTimeout(archiveTimerRef.current);
    };
  }, []);

  const handleToggle = useCallback(() => {
    const wasCompleted = toggleComplete(task.id);
    if (wasCompleted) {
      // Task was just completed — celebrate then auto-archive
      setCelebrating(true);
      archiveTimerRef.current = setTimeout(() => {
        archiveTask(task.id);
      }, AUTO_ARCHIVE_DELAY);
    } else {
      // Un-completing — cancel any pending archive
      if (archiveTimerRef.current) clearTimeout(archiveTimerRef.current);
      setCelebrating(false);
    }
  }, [toggleComplete, archiveTask, task.id]);
  const urgency = classifyDueDate(task.dueDate);
  const borderColor = !isCompleted ? getDueDateColor(urgency).split(' ')[0]?.replace('text-', 'border-') ?? 'border-transparent' : 'border-transparent';

  const taskTags = task.tags
    .map((id) => tags.find((t) => t.id === id))
    .filter(Boolean) as typeof tags;

  return (
    <>
      <div
        className={clsx(
          'group relative rounded-lg border-l-4 bg-white p-4 shadow-sm transition-shadow hover:shadow-md',
          borderColor,
          isCompleted && 'opacity-60',
        )}
      >
        <div className="flex items-start gap-3">
          <label className="mt-0.5 flex shrink-0 cursor-pointer items-center">
            <input
              type="checkbox"
              checked={isCompleted}
              onChange={handleToggle}
              className="h-4.5 w-4.5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
            />
          </label>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <h3
                className={clsx(
                  'text-sm font-medium text-gray-900',
                  isCompleted && 'line-through text-gray-500',
                )}
              >
                {task.title}
              </h3>
              <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                <button
                  type="button"
                  onClick={() => onEdit(task.id)}
                  className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                  aria-label="Edit task"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(true)}
                  className="rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-600"
                  aria-label="Delete task"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                  </svg>
                </button>
              </div>
            </div>
            {task.description && (
              <p className="mt-1 line-clamp-2 text-sm text-gray-500">
                {task.description}
              </p>
            )}
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <DueDateIndicator dueDate={task.dueDate} />
              {taskTags.map((tag) => (
                <TagBadge key={tag.id} tag={tag} />
              ))}
              <TaskSourceIndicator source={task.source} />
            </div>
          </div>
        </div>
      </div>
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={() => deleteTask(task.id)}
        title="Delete Task"
        message={`Are you sure you want to delete "${task.title}"? This action cannot be undone.`}
        confirmLabel="Delete"
        variant="danger"
      />
      <CelebrationOverlay
        active={celebrating}
        onComplete={() => setCelebrating(false)}
      />
    </>
  );
}
