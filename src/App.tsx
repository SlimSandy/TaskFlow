import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { type FilterState, type TaskId, DEFAULT_ACTIVE_FILTER } from '@/types';
import { TaskProvider } from '@/context/TaskContext';
import { AppShell } from '@/components/layout/AppShell';
import { TasksPage } from './pages/TasksPage';
import { ArchivePage } from './pages/ArchivePage';
import { TaskForm } from '@/components/tasks/TaskForm';
import { TaskDetail } from '@/components/tasks/TaskDetail';
import { ImportModal } from '@/components/import/ImportModal';
import { SettingsModal } from '@/components/import/SettingsModal';

export default function App() {
  const [filter, setFilter] = useState<FilterState>(DEFAULT_ACTIVE_FILTER);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<TaskId | undefined>();
  const [detailTaskId, setDetailTaskId] = useState<TaskId | null>(null);
  const [showImport, setShowImport] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const handleAddTask = () => {
    setEditingTaskId(undefined);
    setShowTaskForm(true);
  };

  const handleEditTask = (id: TaskId) => {
    setEditingTaskId(id);
    setShowTaskForm(true);
  };

  return (
    <BrowserRouter>
      <TaskProvider>
        <AppShell
          onAddTask={handleAddTask}
          onImport={() => setShowImport(true)}
          onOpenSettings={() => setShowSettings(true)}
          filter={filter}
          onFilterChange={setFilter}
        >
          <Routes>
            <Route
              path="/"
              element={
                <TasksPage
                  filter={filter}
                  onFilterChange={setFilter}
                  onEditTask={handleEditTask}
                  onViewTask={setDetailTaskId}
                  onAddTask={handleAddTask}
                />
              }
            />
            <Route path="/archive" element={<ArchivePage />} />
          </Routes>
        </AppShell>

        <TaskForm
          isOpen={showTaskForm}
          onClose={() => setShowTaskForm(false)}
          taskId={editingTaskId}
        />
        <TaskDetail
          isOpen={detailTaskId !== null}
          onClose={() => setDetailTaskId(null)}
          taskId={detailTaskId}
        />
        <ImportModal
          isOpen={showImport}
          onClose={() => setShowImport(false)}
        />
        <SettingsModal
          isOpen={showSettings}
          onClose={() => setShowSettings(false)}
        />
      </TaskProvider>
    </BrowserRouter>
  );
}
