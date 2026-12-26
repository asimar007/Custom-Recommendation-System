import { GridSkeleton } from "@/components/Skeleton";

// Shown while the home page fetches its first page or runs a search.
export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8 pt-8" aria-busy="true">
      <p className="sr-only">Loading…</p>
      <div className="h-12 w-40 animate-pulse bg-paper-deep" />
      <div className="mt-10 mb-12 h-14 border-b-2 border-ink/20" />
      <GridSkeleton />
    </div>
  );
}
