import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { fetchQuery, preloadQuery, preloadedQueryResult } from "convex/nextjs";
import { api } from "../../../../convex/_generated/api";
import { Masthead } from "@/components/Masthead";
import { VideoArticle } from "@/components/VideoArticle";
import { RelatedList } from "@/components/RelatedList";
import { RelatedSkeleton } from "@/components/Skeleton";

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const video = await fetchQuery(api.video.getVideo, { id });
  if (!video) return { title: "Not found" };
  return { title: video.title, description: video.description.slice(0, 160) };
}

export default async function VideoPage({ params }: { params: Params }) {
  const { id } = await params;
  const [preloaded, categories] = await Promise.all([
    preloadQuery(api.video.getVideo, { id }),
    fetchQuery(api.video.listCategories, {}),
  ]);
  // Bad or deleted id: real 404 status and the styled not-found page.
  if (!preloadedQueryResult(preloaded)) notFound();

  return (
    <>
      <Masthead categories={categories} />
      <main id="main" className="mx-auto max-w-6xl px-5 sm:px-8 pt-10 grid gap-14 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <VideoArticle preloaded={preloaded} />
        <aside aria-labelledby="related-heading">
          <h2 id="related-heading" className="kicker border-t border-ink pt-3">
            More like this
          </h2>
          {/* Streams in after the article: the page does not wait for the vector search. */}
          <Suspense fallback={<RelatedSkeleton />}>
            <RelatedList id={id} />
          </Suspense>
        </aside>
      </main>
    </>
  );
}
