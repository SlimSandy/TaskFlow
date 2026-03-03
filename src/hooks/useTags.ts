import { useMemo, useCallback } from 'react';
import type { Tag, TagId } from '@/types';
import { TAG_COLORS } from '@/constants';

interface TagOperations {
  addTag: (name: string) => Tag;
  removeTag: (tagId: TagId) => void;
}

export function useTags(tags: Tag[], operations: TagOperations) {
  const getTagById = useCallback(
    (id: TagId): Tag | undefined => tags.find((t) => t.id === id),
    [tags],
  );

  const getTagsByIds = useCallback(
    (ids: TagId[]): Tag[] =>
      ids.map((id) => tags.find((t) => t.id === id)).filter(Boolean) as Tag[],
    [tags],
  );

  const tagColorMap = useMemo(
    () =>
      new Map(
        tags.map((t) => {
          const color = TAG_COLORS[t.colorIndex % TAG_COLORS.length]!;
          return [t.id, color];
        }),
      ),
    [tags],
  );

  return {
    tags,
    addTag: operations.addTag,
    removeTag: operations.removeTag,
    getTagById,
    getTagsByIds,
    tagColorMap,
  };
}
