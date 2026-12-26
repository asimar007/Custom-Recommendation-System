import Image from "next/image";
import Link from "next/link";
import { fetchAction } from "convex/nextjs";
import { api } from "../../convex/_generated/api";
import type { ScoredVideo } from "../../convex/video";
import { formatScore } from "@/components/ResultRow";

// Server component. Streams in under <Suspense>: the article shows first, this follows.
// Uses the video's stored embedding on the backend, so it costs no Voyage call.
export async function RelatedList({ id }: { id: string }) {
  let related: ScoredVideo[];
  try {
    related = await fetchAction(api.video.relatedVideos, { id });
  } catch (error) {
    console.error("relatedVideos failed:", error);
    return <p className="text-sm text-muted">Related videos are unavailable right now.</p>;
  }

  if (related.length === 0) {
    return <p className="text-sm text-muted">Nothing similar in the library yet.</p>;
  }

  return (
    <ul>
      {related.map((video) => (
        <li key={video._id} className="group border-b border-rule last:border-0">
          <Link href={`/videos/${video._id}`} className="grid grid-cols-[7rem_1fr] gap-4 py-4">
            <div className="relative aspect-video overflow-hidden bg-paper-deep">
              <Image src={video.thumbnail} alt="" fill sizes="7rem" className="object-cover" />
            </div>
            <div>
              <p className="kicker text-accent">{formatScore(video.score)}</p>
              <p className="mt-1 font-serif text-lg leading-snug decoration-1 underline-offset-4 group-hover:underline">
                {video.title}
              </p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
