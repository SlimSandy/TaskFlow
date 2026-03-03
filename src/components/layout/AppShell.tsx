import { useState, type ReactNode } from 'react';
import type { FilterState } from '@/types';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { MobileNav } from './MobileNav';

interface AppShellProps {
  children: ReactNode;
  onAddTask: () => void;
  onImport: () => void;
  onOpenSettings: () => void;
  filter: FilterState;
  onFilterChange: (filter: FilterState) => void;
}

export function AppShell({ children, onAddTask, onImport, onOpenSettings, filter, onFilterChange }: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        onAddTask={onAddTask}
        onImport={onImport}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
      />
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onOpenSettings={onOpenSettings}
        filter={filter}
        onFilterChange={onFilterChange}
      />
      <main className="pt-16 pb-20 md:ml-72 md:pb-6">
        <div className="mx-auto max-w-4xl px-4 py-6 md:px-6">
          {children}
        </div>
      </main>
      <MobileNav />
    </div>
  );
}
