import Image from "next/image";
import Link from "next/link";
import type { ScoredVideo } from "../../convex/video";

export const formatScore = (score: number) => `${Math.round(score * 100)}% match`;

// One search result in the index-style list: rank, picture, headline, match score.
export function ResultRow({ video, rank }: { video: ScoredVideo; rank: number }) {
  return (
    <li className="group border-b border-rule">
      <Link
        href={`/videos/${video._id}`}
        className="grid grid-cols-[2rem_1fr] sm:grid-cols-[3rem_12rem_1fr] gap-4 sm:gap-6 py-6 items-start"
      >
        <span className="font-serif text-2xl text-muted tabular-nums">{rank}</span>
        <div className="relative hidden sm:block aspect-video overflow-hidden bg-paper-deep">
          <Image src={video.thumbnail} alt="" fill sizes="12rem" className="object-cover" />
        </div>
        <div>
          <p className="kicker text-muted">
            {video.category} · <span className="text-accent">{formatScore(video.score)}</span>
          </p>
          <h3 className="mt-1.5 font-serif text-2xl leading-tight decoration-1 underline-offset-4 group-hover:underline">
            {video.title}
          </h3>
          <p className="mt-2 text-sm text-muted line-clamp-2">{video.description}</p>
        </div>
      </Link>
    </li>
  );
}
