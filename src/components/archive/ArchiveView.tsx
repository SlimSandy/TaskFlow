import { useState } from 'react';
import { type FilterState, DEFAULT_ARCHIVE_FILTER, TaskStatus } from '@/types';
import { useTaskContext } from '@/context/TaskContext';
import { useFilteredTasks } from '@/hooks';
import { FilterBar } from '@/components/filters/FilterBar';
import { ArchiveCard } from './ArchiveCard';
import { Button } from '@/components/common/Button';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';

export function ArchiveView() {
  const { tasks, deleteArchived } = useTaskContext();
  const [filter, setFilter] = useState<FilterState>(DEFAULT_ARCHIVE_FILTER);
  const [showBulkDelete, setShowBulkDelete] = useState(false);

  const archivedTasks = useFilteredTasks(tasks, filter);
  const totalArchived = tasks.filter(
    (t) => t.status === TaskStatus.Archived,
  ).length;

  const handleBulkDelete = () => {
    const archived = tasks.filter((t) => t.status === TaskStatus.Archived);
    for (const task of archived) {
      deleteArchived(task.id);
    }
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Archive</h2>
          <p className="text-sm text-gray-500">
            {totalArchived} archived task{totalArchived !== 1 ? 's' : ''}
          </p>
        </div>
        {totalArchived > 0 && (
          <Button
            variant="danger"
            size="sm"
            onClick={() => setShowBulkDelete(true)}
          >
            Delete all
          </Button>
        )}
      </div>

      {totalArchived > 0 && (
        <div className="mb-4">
          <FilterBar filter={filter} onFilterChange={setFilter} />
        </div>
      )}

      {archivedTasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 px-6 py-16 text-center">
          <div className="mb-4 text-5xl">{'\uD83D\uDDC4\uFE0F'}</div>
          <h3 className="text-lg font-semibold text-gray-900">
            {totalArchived === 0 ? 'No archived tasks' : 'No matching tasks'}
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            {totalArchived === 0
              ? 'Completed tasks you archive will appear here.'
              : 'Try adjusting your search or filters.'}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {archivedTasks.map((task) => (
            <ArchiveCard key={task.id} task={task} />
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={showBulkDelete}
        onClose={() => setShowBulkDelete(false)}
        onConfirm={handleBulkDelete}
        title="Delete All Archived Tasks"
        message={`Are you sure you want to permanently delete all ${totalArchived} archived tasks? This cannot be undone.`}
        confirmLabel="Delete all"
        variant="danger"
      />
    </div>
  );
}
