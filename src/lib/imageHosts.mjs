// Hosts allowed for video thumbnails. Used by next.config.mjs (image optimizer)
// and by convex/video.ts (upload check), so both always agree.
// Plain .mjs so next.config.mjs can import it without a TypeScript step.
export const IMAGE_HOSTS = [
  "github.com",
  "raw.githubusercontent.com",
  "i.ytimg.com",
  "img.youtube.com",
];
