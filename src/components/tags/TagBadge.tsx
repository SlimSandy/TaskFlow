import type { Tag } from '@/types';
import { TAG_COLORS } from '@/constants';
import { Badge } from '@/components/common/Badge';

interface TagBadgeProps {
  tag: Tag;
  onRemove?: () => void;
  onClick?: () => void;
}

export function TagBadge({ tag, onRemove, onClick }: TagBadgeProps) {
  const color = TAG_COLORS[tag.colorIndex % TAG_COLORS.length]!;
  return (
    <Badge
      bgColor={color.bg}
      textColor={color.text}
      onRemove={onRemove}
      onClick={onClick}
    >
      {tag.name}
    </Badge>
  );
}
