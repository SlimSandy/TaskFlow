import { useState, useRef } from 'react';
import type { TagId } from '@/types';
import { useTaskContext } from '@/context/TaskContext';
import { TagBadge } from './TagBadge';

interface TagInputProps {
  selectedTagIds: TagId[];
  onChange: (tagIds: TagId[]) => void;
}

export function TagInput({ selectedTagIds, onChange }: TagInputProps) {
  const { tags, addTag } = useTaskContext();
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedTags = tags.filter((t) => selectedTagIds.includes(t.id));
  const suggestions = tags.filter(
    (t) =>
      !selectedTagIds.includes(t.id) &&
      t.name.includes(query.toLowerCase().trim()),
  );

  const handleSelect = (tagId: TagId) => {
    onChange([...selectedTagIds, tagId]);
    setQuery('');
    setIsOpen(false);
    inputRef.current?.focus();
  };

  const handleRemove = (tagId: TagId) => {
    onChange(selectedTagIds.filter((id) => id !== tagId));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && query.trim()) {
      e.preventDefault();
      const existing = tags.find(
        (t) => t.name === query.toLowerCase().trim(),
      );
      if (existing) {
        if (!selectedTagIds.includes(existing.id)) {
          handleSelect(existing.id);
        }
      } else {
        const newTag = addTag(query.trim());
        onChange([...selectedTagIds, newTag.id]);
        setQuery('');
        setIsOpen(false);
      }
    }
    if (
      e.key === 'Backspace' &&
      !query &&
      selectedTagIds.length > 0
    ) {
      handleRemove(selectedTagIds[selectedTagIds.length - 1]!);
    }
  };

  return (
    <div className="relative">
      <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-2 focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500">
        {selectedTags.map((tag) => (
          <TagBadge
            key={tag.id}
            tag={tag}
            onRemove={() => handleRemove(tag.id)}
          />
        ))}
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onBlur={() => setTimeout(() => setIsOpen(false), 200)}
          onKeyDown={handleKeyDown}
          placeholder={selectedTags.length === 0 ? 'Add tags...' : ''}
          className="min-w-[80px] flex-1 border-none p-0 text-sm focus:ring-0"
        />
      </div>
      {isOpen && (query || suggestions.length > 0) && (
        <div className="absolute z-20 mt-1 w-full rounded-lg border border-gray-200 bg-white py-1 shadow-lg">
          {suggestions.map((tag) => (
            <button
              key={tag.id}
              type="button"
              className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm hover:bg-gray-50"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => handleSelect(tag.id)}
            >
              <TagBadge tag={tag} />
            </button>
          ))}
          {query.trim() &&
            !tags.find((t) => t.name === query.toLowerCase().trim()) && (
              <button
                type="button"
                className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm text-indigo-600 hover:bg-indigo-50"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  const newTag = addTag(query.trim());
                  onChange([...selectedTagIds, newTag.id]);
                  setQuery('');
                  setIsOpen(false);
                }}
              >
                Create "{query.trim()}"
              </button>
            )}
        </div>
      )}
    </div>
  );
}
