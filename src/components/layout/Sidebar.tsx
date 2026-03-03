import { NavLink } from 'react-router-dom';
import clsx from 'clsx';
import type { TagId, FilterState } from '@/types';
import { useTaskContext } from '@/context/TaskContext';
import { TagFilter } from '@/components/tags/TagFilter';
import { Button } from '@/components/common/Button';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSettings: () => void;
  filter: FilterState;
  onFilterChange: (filter: FilterState) => void;
}

const navItems = [
  {
    to: '/',
    label: 'Tasks',
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0ZM3.75 12h.007v.008H3.75V12Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm-.375 5.25h.007v.008H3.75v-.008Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
      </svg>
    ),
  },
  {
    to: '/archive',
    label: 'Archive',
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z" />
      </svg>
    ),
  },
];

export function Sidebar({ isOpen, onClose, onOpenSettings, filter, onFilterChange }: SidebarProps) {
  const { stats, bulkArchiveCompleted } = useTaskContext();

  const handleToggleTag = (tagId: TagId) => {
    const selected = filter.selectedTags.includes(tagId)
      ? filter.selectedTags.filter((id) => id !== tagId)
      : [...filter.selectedTags, tagId];
    onFilterChange({ ...filter, selectedTags: selected });
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={clsx(
          'fixed left-0 top-16 z-40 h-[calc(100vh-4rem)] w-72 border-r border-gray-200 bg-white transition-transform duration-200 md:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-full flex-col overflow-y-auto p-4">
          {/* Navigation */}
          <nav className="space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  clsx(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-gray-700 hover:bg-gray-50',
                  )
                }
                end
              >
                {item.icon}
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Stats */}
          <div className="mt-6 rounded-lg bg-gray-50 p-3">
            <div className="grid grid-cols-2 gap-2 text-center">
              <div>
                <div className="text-xl font-bold text-gray-900">
                  {stats.active}
                </div>
                <div className="text-xs text-gray-500">Active</div>
              </div>
              <div>
                <div className="text-xl font-bold text-gray-900">
                  {stats.completed}
                </div>
                <div className="text-xs text-gray-500">Completed</div>
              </div>
              {stats.overdue > 0 && (
                <div className="col-span-2">
                  <div className="text-xl font-bold text-red-600">
                    {stats.overdue}
                  </div>
                  <div className="text-xs text-red-500">Overdue</div>
                </div>
              )}
            </div>
            {stats.completed > 0 && (
              <Button
                variant="secondary"
                size="sm"
                className="mt-3 w-full"
                onClick={bulkArchiveCompleted}
              >
                Archive completed ({stats.completed})
              </Button>
            )}
          </div>

          {/* Tag Filter */}
          <div className="mt-6">
            <TagFilter
              selectedTagIds={filter.selectedTags}
              onToggleTag={handleToggleTag}
            />
          </div>

          {/* Settings */}
          <div className="mt-auto pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onOpenSettings}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
              </svg>
              Settings
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
