"use client";

import { useEffect, useRef } from "react";
import { usePaginatedQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import type { VideoSummary } from "../../convex/video";
import { VideoCard } from "@/components/VideoCard";
import { CardSkeleton } from "@/components/Skeleton";
import { PAGE_SIZE } from "@/lib/paging";

interface LatestGridProps {
  category?: string;
  // First page rendered on the server, shown until the live query has loaded.
  initial: VideoSummary[];
  // The lead story above the grid; never repeated in the grid.
  leadId?: string;
}

// Convex has no preloaded paginated query, so the server's first page is the
// fallback here and usePaginatedQuery takes over once it has loaded.
export function LatestGrid({ category, initial, leadId }: LatestGridProps) {
  const { results, status, loadMore } = usePaginatedQuery(
    api.video.listVideos,
    category ? { category } : {},
    { initialNumItems: PAGE_SIZE + 1 } // +1: the lead story comes from the same list
  );
  const videos = (status === "LoadingFirstPage" ? initial : results).filter(
    (video) => video._id !== leadId
  );

  // Load the next page when the "More stories" button scrolls into view.
  const sentinel = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const node = sentinel.current;
    if (!node || status !== "CanLoadMore") return;
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && loadMore(PAGE_SIZE),
      { rootMargin: "400px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [status, loadMore]);

  if (videos.length === 0 && status !== "LoadingFirstPage") {
    return <p className="font-serif text-xl italic text-muted">No more stories in this section yet.</p>;
  }

  return (
    <>
      <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {videos.map((video) => (
          <VideoCard key={video._id} video={video} />
        ))}
        {status === "LoadingMore" &&
          Array.from({ length: 3 }, (_, i) => <CardSkeleton key={`more-${i}`} />)}
      </div>
      {status === "CanLoadMore" && (
        <div className="mt-14 text-center">
          {/* Also a real button: works with keyboard and without IntersectionObserver. */}
          <button
            ref={sentinel}
            onClick={() => loadMore(PAGE_SIZE)}
            className="kicker border-b border-ink pb-0.5 transition-colors hover:border-accent hover:text-accent"
          >
            More stories
          </button>
        </div>
      )}
    </>
  );
}
