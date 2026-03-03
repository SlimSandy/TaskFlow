export type TaskId = string;
export type TagId = string;

export enum TaskStatus {
  Active = 'active',
  Completed = 'completed',
  Archived = 'archived',
}

export enum DueDateUrgency {
  Overdue = 'overdue',
  DueToday = 'due-today',
  DueSoon = 'due-soon',
  Upcoming = 'upcoming',
  Later = 'later',
  NoDueDate = 'none',
}

export enum TaskSource {
  Manual = 'manual',
  Email = 'email',
  Slack = 'slack',
  Document = 'document',
}

export interface Tag {
  id: TagId;
  name: string;
  colorIndex: number;
}

export interface TaskSourceMetadata {
  sourceId: string;
  sourceType: TaskSource;
  importedAt: string;
  rawData?: Record<string, unknown>;
}

export interface Task {
  id: TaskId;
  title: string;
  description: string;
  status: TaskStatus;
  tags: TagId[];
  dueDate: string | null;
  createdAt: string;
  completedAt: string | null;
  archivedAt: string | null;
  source: TaskSource;
  sourceMetadata?: TaskSourceMetadata;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  dueDate?: string | null;
  tags?: TagId[];
  source?: TaskSource;
  sourceMetadata?: TaskSourceMetadata;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string;
  dueDate?: string | null;
  tags?: TagId[];
}
