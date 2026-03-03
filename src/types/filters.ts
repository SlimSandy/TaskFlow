import { type TagId, DueDateUrgency, TaskStatus } from './task';

export enum SortField {
  CreatedAt = 'createdAt',
  DueDate = 'dueDate',
  Title = 'title',
}

export enum SortDirection {
  Asc = 'asc',
  Desc = 'desc',
}

export interface SortOption {
  field: SortField;
  direction: SortDirection;
}

export interface FilterState {
  searchQuery: string;
  selectedTags: TagId[];
  dueDateUrgency: DueDateUrgency[];
  statuses: TaskStatus[];
  sort: SortOption;
}

export const DEFAULT_ACTIVE_FILTER: FilterState = {
  searchQuery: '',
  selectedTags: [],
  dueDateUrgency: [],
  statuses: [TaskStatus.Active, TaskStatus.Completed],
  sort: { field: SortField.CreatedAt, direction: SortDirection.Desc },
};

export const DEFAULT_ARCHIVE_FILTER: FilterState = {
  searchQuery: '',
  selectedTags: [],
  dueDateUrgency: [],
  statuses: [TaskStatus.Archived],
  sort: { field: SortField.CreatedAt, direction: SortDirection.Desc },
};
