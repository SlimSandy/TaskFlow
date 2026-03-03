import { useState } from 'react';
import type { ExtractedTask, ExtractionMethod } from '@/types/extraction';
import { Badge } from '@/components/common/Badge';
import clsx from 'clsx';

interface ExtractedTaskListProps {
  tasks: ExtractedTask[];
  selectedIds: Set<string>;
  onToggle: (id: string) => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
  onUpdateTitle: (id: string, title: string) => void;
  method: ExtractionMethod;
}

export function ExtractedTaskList({
  tasks,
  selectedIds,
  onToggle,
  onSelectAll,
  onDeselectAll,
  onUpdateTitle,
  method,
}: ExtractedTaskListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  const allSelected = tasks.length > 0 && selectedIds.size === tasks.length;

  const startEdit = (task: ExtractedTask) => {
    setEditingId(task.id);
    setEditValue(task.title);
  };

  const commitEdit = () => {
    if (editingId && editValue.trim()) {
      onUpdateTitle(editingId, editValue.trim());
    }
    setEditingId(null);
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-700">
            {tasks.length} task{tasks.length !== 1 ? 's' : ''} found
          </span>
          <Badge
            bgColor={method === 'ai' ? 'bg-purple-100' : 'bg-gray-100'}
            textColor={method === 'ai' ? 'text-purple-700' : 'text-gray-600'}
          >
            {method === 'ai' ? 'AI' : 'Pattern'}
          </Badge>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={allSelected ? onDeselectAll : onSelectAll}
            className="text-xs text-indigo-600 hover:text-indigo-800"
          >
            {allSelected ? 'Deselect all' : 'Select all'}
          </button>
        </div>
      </div>

      {/* Task list */}
      <div className="max-h-[340px] space-y-1.5 overflow-y-auto">
        {tasks.map((task) => {
          const isSelected = selectedIds.has(task.id);
          const isEditing = editingId === task.id;

          return (
            <div
              key={task.id}
              className={clsx(
                'flex items-start gap-3 rounded-lg border p-3 transition-colors',
                isSelected
                  ? 'border-indigo-200 bg-indigo-50/50'
                  : 'border-gray-200 bg-white',
              )}
            >
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => onToggle(task.id)}
                className="mt-0.5 h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
              />
              <div className="min-w-0 flex-1">
                {isEditing ? (
                  <input
                    type="text"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onBlur={commitEdit}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') commitEdit();
                      if (e.key === 'Escape') setEditingId(null);
                    }}
                    className="w-full rounded border border-indigo-300 px-2 py-0.5 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    autoFocus
                  />
                ) : (
                  <p
                    className="cursor-pointer text-sm font-medium text-gray-900 hover:text-indigo-700"
                    onClick={() => startEdit(task)}
                    title="Click to edit"
                  >
                    {task.title}
                  </p>
                )}
                {task.description && (
                  <p className="mt-0.5 text-xs text-gray-500 line-clamp-1">
                    {task.description}
                  </p>
                )}
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  {task.dueDate && (
                    <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-1.5 py-0.5 text-xs text-amber-700">
                      {task.dueDate}
                    </span>
                  )}
                  {task.suggestedTags.map((tag) => (
                    <Badge
                      key={tag}
                      bgColor="bg-gray-100"
                      textColor="text-gray-600"
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected count */}
      <div className="mt-3 text-xs text-gray-500">
        {selectedIds.size} of {tasks.length} selected for import
      </div>
    </div>
  );
}
