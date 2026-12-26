// Grey placeholder blocks shown while server data loads.
const Block = ({ className }: { className: string }) => (
  <div className={`animate-pulse bg-paper-deep ${className}`} />
);

export const CardSkeleton = () => (
  <div aria-hidden="true">
    <Block className="aspect-video" />
    <Block className="mt-4 h-3 w-20" />
    <Block className="mt-3 h-6 w-4/5" />
    <Block className="mt-2 h-4 w-full" />
  </div>
);

export const GridSkeleton = ({ count = 6 }: { count?: number }) => (
  <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
    {Array.from({ length: count }, (_, i) => (
      <CardSkeleton key={i} />
    ))}
  </div>
);

export const RelatedSkeleton = () => (
  <div aria-hidden="true">
    {Array.from({ length: 4 }, (_, i) => (
      <div key={i} className="grid grid-cols-[7rem_1fr] gap-4 py-4 border-b border-rule">
        <Block className="aspect-video" />
        <div>
          <Block className="h-3 w-16" />
          <Block className="mt-2 h-5 w-full" />
        </div>
      </div>
    ))}
  </div>
);

export const ArticleSkeleton = () => (
  <div aria-hidden="true" className="max-w-3xl">
    <Block className="h-3 w-24" />
    <Block className="mt-4 h-12 w-full" />
    <Block className="mt-2 h-12 w-2/3" />
    <Block className="mt-8 aspect-video" />
    <Block className="mt-8 h-4 w-full" />
    <Block className="mt-2 h-4 w-11/12" />
  </div>
);
