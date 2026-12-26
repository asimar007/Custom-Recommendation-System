import Image from "next/image";
import Link from "next/link";
import type { VideoSummary } from "../../convex/video";

// The newest video, set large at the top of the page like a front-page story.
export function LeadStory({ video }: { video: VideoSummary }) {
  return (
    <article className="group grid gap-6 md:grid-cols-[3fr_2fr] md:gap-10 md:items-center">
      <Link href={`/videos/${video._id}`} className="block" tabIndex={-1} aria-hidden="true">
        <div className="relative aspect-video overflow-hidden bg-paper-deep">
          <Image
            src={video.thumbnail}
            alt=""
            fill
            preload
            sizes="(max-width: 768px) 100vw, 60vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
          />
        </div>
      </Link>
      <div>
        <p className="kicker text-accent">
          Latest · {video.category}
        </p>
        <h2 className="mt-3 font-serif text-4xl sm:text-5xl leading-[1.05] tracking-tight text-balance">
          <Link
            href={`/videos/${video._id}`}
            className="decoration-1 underline-offset-[6px] hover:underline"
          >
            {video.title}
          </Link>
        </h2>
        <p className="mt-4 text-lg text-muted line-clamp-4">{video.description}</p>
      </div>
    </article>
  );
}
