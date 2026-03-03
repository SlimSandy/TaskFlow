import { useMemo } from 'react';
import { type Task, type FilterState, SortField, SortDirection } from '@/types';
import { classifyDueDate } from '@/utils';

export function useFilteredTasks(tasks: Task[], filter: FilterState): Task[] {
  return useMemo(() => {
    let result = tasks;

    // Filter by status
    if (filter.statuses.length > 0) {
      result = result.filter((t) => filter.statuses.includes(t.status));
    }

    // Filter by search query
    if (filter.searchQuery.trim()) {
      const q = filter.searchQuery.toLowerCase();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q),
      );
    }

    // Filter by tags (intersection: task must have ALL selected tags)
    if (filter.selectedTags.length > 0) {
      result = result.filter((t) =>
        filter.selectedTags.every((tagId) => t.tags.includes(tagId)),
      );
    }

    // Filter by due date urgency
    if (filter.dueDateUrgency.length > 0) {
      result = result.filter((t) =>
        filter.dueDateUrgency.includes(classifyDueDate(t.dueDate)),
      );
    }

    // Sort
    const { field, direction } = filter.sort;
    const mult = direction === SortDirection.Asc ? 1 : -1;

    result = [...result].sort((a, b) => {
      switch (field) {
        case SortField.Title:
          return mult * a.title.localeCompare(b.title);
        case SortField.DueDate: {
          if (!a.dueDate && !b.dueDate) return 0;
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return mult * (new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
        }
        case SortField.CreatedAt:
        default:
          return mult * (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      }
    });

    return result;
  }, [tasks, filter]);
}
