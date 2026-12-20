export function StageSkeleton() {
  return (
    <div
      className="flex h-full min-h-[240px] flex-col gap-2.5"
      aria-busy="true"
      aria-label="Loading machine"
    >
      <div className="flex items-center gap-2">
        <div className="h-3 w-24 animate-pulse bg-line/60" />
        <div className="ml-auto h-3 w-16 animate-pulse bg-line/40" />
      </div>

      <div className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="bg-panel px-2.5 py-2">
            <div className="h-2.5 w-12 animate-pulse bg-line/50" />
            <div className="mt-1 h-3 w-16 animate-pulse bg-line/70" />
          </div>
        ))}
      </div>

      <div className="grid min-h-0 flex-1 gap-2.5 md:grid-cols-[minmax(0,1fr)_210px]">
        <div className="flex min-h-[180px] flex-col border border-line bg-panel p-2.5">
          <div className="h-3 w-28 animate-pulse bg-line/60" />
          <div className="mt-2 min-h-0 flex-1 animate-pulse border border-line bg-line/35" />
        </div>
        <div className="flex min-h-0 flex-col gap-2.5">
          <div className="h-28 animate-pulse border border-line bg-line/35" />
          <div className="min-h-[100px] flex-1 animate-pulse border border-line bg-line/30" />
        </div>
      </div>

      <div className="h-20 animate-pulse border border-line bg-line/25" />
      <span className="sr-only">Loading cartridge stage…</span>
    </div>
  );
}
