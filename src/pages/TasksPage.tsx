import type { FilterState, TaskId } from '@/types';
import { useTaskContext } from '@/context/TaskContext';
import { useFilteredTasks } from '@/hooks';
import { FilterBar } from '@/components/filters/FilterBar';
import { TaskList } from '@/components/tasks/TaskList';

interface TasksPageProps {
  filter: FilterState;
  onFilterChange: (filter: FilterState) => void;
  onEditTask: (id: TaskId) => void;
  onViewTask: (id: TaskId) => void;
  onAddTask: () => void;
}

export function TasksPage({
  filter,
  onFilterChange,
  onEditTask,
  onAddTask,
}: TasksPageProps) {
  const { tasks } = useTaskContext();
  const filteredTasks = useFilteredTasks(tasks, filter);
  const hasFilters =
    filter.searchQuery.trim() !== '' || filter.selectedTags.length > 0;

  return (
    <div>
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-gray-900">Tasks</h2>
      </div>
      <div className="mb-4">
        <FilterBar filter={filter} onFilterChange={onFilterChange} />
      </div>
      <TaskList
        tasks={filteredTasks}
        onEdit={onEditTask}
        onAddTask={onAddTask}
        hasFilters={hasFilters}
      />
    </div>
  );
}
