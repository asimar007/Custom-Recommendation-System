import type { Metadata } from "next";
import { fetchAction, fetchQuery } from "convex/nextjs";
import { api } from "../../../convex/_generated/api";
import type { ScoredVideo } from "../../../convex/video";
import { Masthead } from "@/components/Masthead";
import { LeadStory } from "@/components/LeadStory";
import { LatestGrid } from "@/components/LatestGrid";
import { ResultRow } from "@/components/ResultRow";
import { PAGE_SIZE } from "@/lib/paging";

type SearchParams = Promise<{ q?: string | string[]; category?: string | string[] }>;

// ?q=a&q=b arrives as an array; use the first value. Blank counts as absent.
function param(value: string | string[] | undefined): string | undefined {
  const first = Array.isArray(value) ? value[0] : value;
  return first?.trim() || undefined;
}

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const { q, category } = await searchParams;
  const query = param(q);
  if (query) return { title: `“${query}”` };
  const section = param(category);
  return section ? { title: section } : {};
}

export default async function HomePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const query = param(params.q);
  const category = param(params.category);
  const categories = await fetchQuery(api.video.listCategories, {});

  return (
    <>
      <Masthead categories={categories} query={query} category={category} />
      <main id="main" className="mx-auto max-w-6xl px-5 sm:px-8 pt-10">
        {query ? (
          <SearchResults query={query} category={category} />
        ) : (
          <Latest category={category} />
        )}
      </main>
    </>
  );
}

async function SearchResults({ query, category }: { query: string; category?: string }) {
  let results: ScoredVideo[];
  try {
    results = await fetchAction(api.video.searchVideos, category ? { query, category } : { query });
  } catch (error) {
    // Usually the Voyage rate limit (3 requests/minute without a payment method).
    console.error("searchVideos failed:", error);
    return (
      <p role="alert" className="font-serif text-2xl italic">
        Search is busy right now. Try again in a minute.
      </p>
    );
  }

  return (
    <section aria-labelledby="results-heading">
      <h1 id="results-heading" className="font-serif text-3xl sm:text-4xl tracking-tight">
        {results.length === 0 ? "No results" : `${results.length} ${results.length === 1 ? "result" : "results"}`} for
        <span className="italic"> “{query}”</span>
        {category && <span className="text-muted"> in {category}</span>}
      </h1>
      {results.length === 0 ? (
        <p className="mt-4 text-muted">
          Search matches meaning, not exact words. Try describing the video another way.
        </p>
      ) : (
        <ol className="mt-6 border-t border-ink">
          {results.map((video, i) => (
            <ResultRow key={video._id} video={video} rank={i + 1} />
          ))}
        </ol>
      )}
    </section>
  );
}

async function Latest({ category }: { category?: string }) {
  // Server-rendered first page: lead story + one grid page, in the HTML.
  const first = await fetchQuery(api.video.listVideos, {
    paginationOpts: { numItems: PAGE_SIZE + 1, cursor: null },
    ...(category ? { category } : {}),
  });
  const [lead, ...rest] = first.page;

  if (!lead) {
    return (
      <p className="font-serif text-2xl italic text-muted">
        {category ? `Nothing in ${category} yet.` : "The library is empty. Submit the first video."}
      </p>
    );
  }

  return (
    <>
      <h1 className="sr-only">{category ?? "Latest videos"}</h1>
      <LeadStory video={lead} />
      <section aria-labelledby="latest-heading" className="mt-16">
        <h2 id="latest-heading" className="kicker border-t border-ink pt-3 mb-8">
          {category ? `More in ${category}` : "Latest"}
        </h2>
        <LatestGrid category={category} initial={rest} leadId={lead._id} />
      </section>
    </>
  );
}
