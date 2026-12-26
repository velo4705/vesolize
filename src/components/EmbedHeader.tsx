import { ArrowUpRight, Info } from 'lucide-react';
import { BrandMark } from './BrandMark';

interface EmbedHeaderProps {
  cartridgeName: string;
  variantName: string | null;
  exploreHref: string;
  onInfo: () => void;
}

export function EmbedHeader({
  cartridgeName,
  variantName,
  exploreHref,
  onInfo,
}: EmbedHeaderProps) {
  const label = variantName ? `${cartridgeName} / ${variantName}` : cartridgeName;
  return (
    <header className="flex h-8 shrink-0 items-center gap-2 border-b border-line bg-panel px-2">
      <BrandMark className="h-5 w-5 text-ink" />
      <span className="shrink-0 text-[13px] min-[1700px]:text-[15px] font-semibold tracking-[-0.03em] text-ink">
        v<span className="text-signal">ESO</span>lize
      </span>
      <span className="min-w-0 truncate border-l border-line pl-2 text-[11px] min-[1700px]:text-[13px] text-ink-soft">
        {label}
      </span>

      <button
        type="button"
        onClick={onInfo}
        aria-label="Open info cheat sheet"
        title="Open info cheat sheet"
        className="ml-auto flex h-6 items-center gap-1 border border-line bg-paper px-1.5 text-[8px] text-ink-soft hover:bg-board hover:text-ink"
      >
        <Info className="h-2.5 w-2.5" /> INFO
      </button>

      <a
        href={exploreHref}
        target="_blank"
        rel="noopener noreferrer"
        className="flex h-6 items-center gap-1 border border-ink bg-ink px-1.5 text-[8px] font-medium text-panel hover:bg-signal hover:border-signal"
      >
        Explore All 60 Machines
        <ArrowUpRight className="h-2.5 w-2.5" />
      </a>
    </header>
  );
}
