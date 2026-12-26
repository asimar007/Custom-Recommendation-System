import Image from "next/image";
import Link from "next/link";
import type { VideoSummary } from "../../convex/video";

// One story in the "Latest" grid: picture, category, headline, two-line excerpt.
export function VideoCard({ video }: { video: VideoSummary }) {
  return (
    <article className="group">
      <Link href={`/videos/${video._id}`} className="block">
        <div className="relative aspect-video overflow-hidden bg-paper-deep">
          <Image
            src={video.thumbnail}
            alt={video.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </div>
        <p className="kicker mt-4 text-accent">{video.category}</p>
        <h3 className="mt-1.5 font-serif text-2xl leading-tight text-balance decoration-1 underline-offset-4 group-hover:underline">
          {video.title}
        </h3>
        <p className="mt-2 text-sm text-muted line-clamp-2">{video.description}</p>
      </Link>
    </article>
  );
}

// Play symbol used on the video page's picture.
export function PlayIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polygon points="6 3 20 12 6 21 6 3" />
    </svg>
  );
}
