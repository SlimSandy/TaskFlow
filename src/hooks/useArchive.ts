import { useMemo } from 'react';
import { type Task, type TaskId, TaskStatus } from '@/types';

interface ArchiveOperations {
  archiveTask: (id: TaskId) => void;
  restoreTask: (id: TaskId) => void;
  deleteArchived: (id: TaskId) => void;
  bulkArchiveCompleted: () => number;
}

export function useArchive(tasks: Task[], operations: ArchiveOperations) {
  const archivedTasks = useMemo(
    () => tasks.filter((t) => t.status === TaskStatus.Archived),
    [tasks],
  );

  return {
    archivedTasks,
    restoreTask: operations.restoreTask,
    deleteArchived: operations.deleteArchived,
    bulkArchiveCompleted: operations.bulkArchiveCompleted,
    archiveTask: operations.archiveTask,
  };
}
