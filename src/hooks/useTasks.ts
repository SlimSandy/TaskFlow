import { useCallback, useMemo } from 'react';
import {
  type Task,
  type Tag,
  type TagId,
  type TaskId,
  type CreateTaskInput,
  type UpdateTaskInput,
  TaskStatus,
  TaskSource,
  DueDateUrgency,
} from '@/types';
import { STORAGE_KEYS } from '@/constants';
import { generateId, classifyDueDate, normalizeTagName, generateTagColorIndex } from '@/utils';
import { useLocalStorage } from './useLocalStorage';

export interface TaskStats {
  total: number;
  active: number;
  completed: number;
  archived: number;
  overdue: number;
}

export interface TasksHookReturn {
  tasks: Task[];
  tags: Tag[];
  addTask: (input: CreateTaskInput) => Task;
  updateTask: (id: TaskId, input: UpdateTaskInput) => void;
  deleteTask: (id: TaskId) => void;
  toggleComplete: (id: TaskId) => boolean;
  archiveTask: (id: TaskId) => void;
  restoreTask: (id: TaskId) => void;
  deleteArchived: (id: TaskId) => void;
  bulkArchiveCompleted: () => number;
  addTag: (name: string) => Tag;
  removeTag: (tagId: TagId) => void;
  stats: TaskStats;
}

export function useTasks(): TasksHookReturn {
  const [tasks, setTasks] = useLocalStorage<Task[]>(STORAGE_KEYS.tasks, []);
  const [tags, setTags] = useLocalStorage<Tag[]>(STORAGE_KEYS.tags, []);

  const addTask = useCallback(
    (input: CreateTaskInput): Task => {
      const task: Task = {
        id: generateId(),
        title: input.title,
        description: input.description ?? '',
        status: TaskStatus.Active,
        tags: input.tags ?? [],
        dueDate: input.dueDate ?? null,
        createdAt: new Date().toISOString(),
        completedAt: null,
        archivedAt: null,
        source: input.source ?? TaskSource.Manual,
        sourceMetadata: input.sourceMetadata,
      };
      setTasks((prev) => [task, ...prev]);
      return task;
    },
    [setTasks],
  );

  const updateTask = useCallback(
    (id: TaskId, input: UpdateTaskInput) => {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === id
            ? {
                ...t,
                ...(input.title !== undefined && { title: input.title }),
                ...(input.description !== undefined && {
                  description: input.description,
                }),
                ...(input.dueDate !== undefined && { dueDate: input.dueDate }),
                ...(input.tags !== undefined && { tags: input.tags }),
              }
            : t,
        ),
      );
    },
    [setTasks],
  );

  const deleteTask = useCallback(
    (id: TaskId) => {
      setTasks((prev) => prev.filter((t) => t.id !== id));
    },
    [setTasks],
  );

  const toggleComplete = useCallback(
    (id: TaskId): boolean => {
      const task = tasks.find((t) => t.id === id);
      const wasActive = task?.status === TaskStatus.Active;
      setTasks((prev) =>
        prev.map((t) =>
          t.id === id
            ? {
                ...t,
                status:
                  t.status === TaskStatus.Completed
                    ? TaskStatus.Active
                    : TaskStatus.Completed,
                completedAt:
                  t.status === TaskStatus.Completed
                    ? null
                    : new Date().toISOString(),
              }
            : t,
        ),
      );
      return wasActive;
    },
    [tasks, setTasks],
  );

  const archiveTask = useCallback(
    (id: TaskId) => {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === id
            ? {
                ...t,
                status: TaskStatus.Archived,
                archivedAt: new Date().toISOString(),
              }
            : t,
        ),
      );
    },
    [setTasks],
  );

  const restoreTask = useCallback(
    (id: TaskId) => {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === id
            ? {
                ...t,
                status: TaskStatus.Active,
                archivedAt: null,
                completedAt: null,
              }
            : t,
        ),
      );
    },
    [setTasks],
  );

  const deleteArchived = useCallback(
    (id: TaskId) => {
      setTasks((prev) => prev.filter((t) => t.id !== id));
    },
    [setTasks],
  );

  const bulkArchiveCompleted = useCallback((): number => {
    let count = 0;
    setTasks((prev) =>
      prev.map((t) => {
        if (t.status === TaskStatus.Completed) {
          count++;
          return {
            ...t,
            status: TaskStatus.Archived,
            archivedAt: new Date().toISOString(),
          };
        }
        return t;
      }),
    );
    return count;
  }, [setTasks]);

  const addTag = useCallback(
    (name: string): Tag => {
      const normalized = normalizeTagName(name);
      const existing = tags.find((t) => t.name === normalized);
      if (existing) return existing;

      const tag: Tag = {
        id: generateId(),
        name: normalized,
        colorIndex: generateTagColorIndex(tags),
      };
      setTags((prev) => [...prev, tag]);
      return tag;
    },
    [tags, setTags],
  );

  const removeTag = useCallback(
    (tagId: TagId) => {
      setTags((prev) => prev.filter((t) => t.id !== tagId));
      setTasks((prev) =>
        prev.map((t) =>
          t.tags.includes(tagId)
            ? { ...t, tags: t.tags.filter((id) => id !== tagId) }
            : t,
        ),
      );
    },
    [setTags, setTasks],
  );

  const stats = useMemo<TaskStats>(() => {
    const active = tasks.filter((t) => t.status === TaskStatus.Active);
    return {
      total: tasks.length,
      active: active.length,
      completed: tasks.filter((t) => t.status === TaskStatus.Completed).length,
      archived: tasks.filter((t) => t.status === TaskStatus.Archived).length,
      overdue: active.filter(
        (t) => classifyDueDate(t.dueDate) === DueDateUrgency.Overdue,
      ).length,
    };
  }, [tasks]);

  return {
    tasks,
    tags,
    addTask,
    updateTask,
    deleteTask,
    toggleComplete,
    archiveTask,
    restoreTask,
    deleteArchived,
    bulkArchiveCompleted,
    addTag,
    removeTag,
    stats,
  };
}
