import type { ReactNode } from 'react';
import clsx from 'clsx';

interface BadgeProps {
  bgColor?: string;
  textColor?: string;
  children: ReactNode;
  onRemove?: () => void;
  onClick?: () => void;
  className?: string;
}

export function Badge({
  bgColor = 'bg-gray-100',
  textColor = 'text-gray-700',
  children,
  onRemove,
  onClick,
  className,
}: BadgeProps) {
  const Component = onClick ? 'button' : 'span';
  return (
    <Component
      className={clsx(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium',
        bgColor,
        textColor,
        onClick && 'cursor-pointer hover:opacity-80',
        className,
      )}
      onClick={onClick}
    >
      {children}
      {onRemove && (
        <button
          type="button"
          className="ml-0.5 inline-flex h-3.5 w-3.5 items-center justify-center rounded-full hover:bg-black/10"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          aria-label="Remove"
        >
          <svg className="h-2.5 w-2.5" viewBox="0 0 8 8" fill="currentColor">
            <path d="M1.172 1.172a.5.5 0 0 1 .707 0L4 3.293l2.121-2.121a.5.5 0 1 1 .707.707L4.707 4l2.121 2.121a.5.5 0 0 1-.707.707L4 4.707 1.879 6.828a.5.5 0 0 1-.707-.707L3.293 4 1.172 1.879a.5.5 0 0 1 0-.707Z" />
          </svg>
        </button>
      )}
    </Component>
  );
}
