import type { TagId } from '@/types';
import { useTaskContext } from '@/context/TaskContext';
import { TagBadge } from './TagBadge';
import { TaskStatus } from '@/types';

interface TagFilterProps {
  selectedTagIds: TagId[];
  onToggleTag: (tagId: TagId) => void;
}

export function TagFilter({ selectedTagIds, onToggleTag }: TagFilterProps) {
  const { tags, tasks } = useTaskContext();

  if (tags.length === 0) return null;

  const tagCounts = new Map<TagId, number>();
  for (const task of tasks) {
    if (task.status !== TaskStatus.Archived) {
      for (const tagId of task.tags) {
        tagCounts.set(tagId, (tagCounts.get(tagId) ?? 0) + 1);
      }
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between px-1 pb-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
          Tags
        </h3>
        {selectedTagIds.length > 0 && (
          <button
            type="button"
            onClick={() => {
              for (const id of selectedTagIds) onToggleTag(id);
            }}
            className="text-xs text-indigo-600 hover:text-indigo-800"
          >
            Clear
          </button>
        )}
      </div>
      <div className="space-y-1">
        {tags.map((tag) => {
          const count = tagCounts.get(tag.id) ?? 0;
          const isSelected = selectedTagIds.includes(tag.id);
          return (
            <label
              key={tag.id}
              className="flex cursor-pointer items-center gap-2 rounded-md px-1 py-1 hover:bg-gray-50"
            >
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => onToggleTag(tag.id)}
                className="h-3.5 w-3.5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
              />
              <TagBadge tag={tag} />
              <span className="ml-auto text-xs text-gray-400">{count}</span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
