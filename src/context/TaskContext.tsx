import { createContext, useContext, type ReactNode } from 'react';
import { useTasks, type TasksHookReturn } from '@/hooks/useTasks';

const TaskContext = createContext<TasksHookReturn | null>(null);

export function TaskProvider({ children }: { children: ReactNode }) {
  const taskState = useTasks();
  return (
    <TaskContext.Provider value={taskState}>{children}</TaskContext.Provider>
  );
}

export function useTaskContext(): TasksHookReturn {
  const ctx = useContext(TaskContext);
  if (!ctx) {
    throw new Error('useTaskContext must be used within a TaskProvider');
  }
  return ctx;
}
