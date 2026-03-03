import type { Tag } from '@/types';
import { TAG_COLORS } from '@/constants';

export function normalizeTagName(name: string): string {
  return name.toLowerCase().trim().replace(/\s+/g, ' ');
}

export function generateTagColorIndex(existingTags: Tag[]): number {
  return existingTags.length % TAG_COLORS.length;
}
