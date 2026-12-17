import { cn } from '../utils/cn';

interface BrandMarkProps {
  className?: string;
}

const V_CELLS = [
  [0, 0],
  [4, 0],
  [0, 1],
  [4, 1],
  [1, 2],
  [3, 2],
  [1, 3],
  [3, 3],
] as const;

export function BrandMark({ className }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={cn('shrink-0', className)}
      aria-hidden="true"
      fill="none"
    >
      <rect
        x="4"
        y="4"
        width="56"
        height="56"
        rx="14"
        stroke="currentColor"
        strokeWidth="2"
      />
      {V_CELLS.map(([column, row]) => (
        <rect
          key={`${column}-${row}`}
          x={13 + column * 8}
          y={13 + row * 8}
          width="7"
          height="7"
          rx="1"
          fill="currentColor"
        />
      ))}
      <rect
        x="29"
        y="45"
        width="7"
        height="7"
        rx="1"
        fill="var(--color-signal)"
      />
    </svg>
  );
}
