"use client";

import Image from "next/image";
import { type Preloaded, usePreloadedQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { PlayIcon } from "@/components/VideoCard";

// Videos stored before URL validation existed may hold a URL that does not parse.
function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

// Server-rendered with the preloaded data, then stays live: edits to the video show up without a reload.
export function VideoArticle({ preloaded }: { preloaded: Preloaded<typeof api.video.getVideo> }) {
  const video = usePreloadedQuery(preloaded);

  if (!video) {
    return <p className="font-serif text-2xl italic text-muted">This video was removed from the library.</p>;
  }

  return (
    <article>
      <p className="kicker text-accent">{video.category}</p>
      <h1 className="mt-3 font-serif text-4xl sm:text-6xl leading-[1.02] tracking-tight text-balance">
        {video.title}
      </h1>

      <figure className="mt-8">
        <a
          href={video.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group relative block aspect-video overflow-hidden bg-paper-deep"
        >
          <Image
            src={video.thumbnail}
            alt={video.title}
            fill
            preload
            sizes="(max-width: 1024px) 100vw, 66vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
          />
          <span className="absolute inset-0 flex items-center justify-center bg-ink/20 transition-colors group-hover:bg-ink/35">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-paper/90 text-ink">
              <PlayIcon className="ml-1 h-7 w-7" />
            </span>
          </span>
        </a>
        <figcaption className="mt-3 flex justify-between gap-4 text-sm text-muted">
          <span>{hostOf(video.url)}</span>
          <a
            href={video.url}
            target="_blank"
            rel="noopener noreferrer"
            className="kicker text-ink underline-offset-4 hover:text-accent hover:underline"
          >
            Watch original ↗
          </a>
        </figcaption>
      </figure>

      <div className="mt-8 max-w-prose space-y-4 font-serif text-xl leading-relaxed">
        {video.description.split(/\n+/).map((paragraph, i) => (
          <p key={i}>{paragraph}</p>
        ))}
      </div>
    </article>
  );
}
