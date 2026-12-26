import { ConvexError, v } from "convex/values";
import {
  action,
  internalMutation,
  internalQuery,
  query,
} from "./_generated/server";
import { embedd } from "./lib/embedd";
import { internal } from "./_generated/api";
import { Doc } from "./_generated/dataModel";
import { IMAGE_HOSTS } from "../src/lib/imageHosts.mjs";

// What the client gets: a video without its embedding (1,024 numbers only search needs).
export type VideoSummary = Omit<Doc<"videos">, "embeddings">;

function withoutEmbeddings(video: Doc<"videos">): VideoSummary {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { embeddings, ...rest } = video;
  return rest;
}

// Throws a ConvexError (message reaches the client) unless value is an https URL.
function checkHttpsUrl(value: string, field: string): URL {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new ConvexError(`${field} is not a valid URL`);
  }
  if (url.protocol !== "https:") {
    throw new ConvexError(`${field} must start with https://`);
  }
  return url;
}

// 1. Fetch multiple videos by IDs
export const fetchVideosData = internalQuery({
  args: { ids: v.array(v.id("videos")) },
  handler: async (ctx, args) => {
    const results: VideoSummary[] = [];
    for (const id of args.ids) {
      const video = await ctx.db.get("videos", id);
      if (video) results.push(withoutEmbeddings(video));
    }
    return results;
  },
});

// 2. Find similar videos using embeddings
export const similarVideos = action({
  args: { query: v.string() },
  handler: async (ctx, args) => {
    const embeddings = await embedd(args.query);

    const result = await ctx.vectorSearch("videos", "by_search", {
      vector: embeddings,
      limit: 6,
    });

    const videoIds = result.map((r) => r._id);

    const videos: VideoSummary[] = await ctx.runQuery(
      internal.video.fetchVideosData,
      { ids: videoIds }
    );
    return videos;
  },
});

// 3. Insert a new video with embeddings
export const insertVideos = internalMutation({
  args: {
    title: v.string(),
    url: v.string(),
    description: v.string(),
    thumbnail: v.string(),
    category: v.string(),
    embeddings: v.array(v.float64()),
  },
  handler: async (ctx, args) => {
    if (
      !args.title ||
      !args.url ||
      !args.description ||
      !args.thumbnail ||
      !args.category ||
      !args.embeddings
    ) {
      throw new Error("Missing required fields");
    }

    const video = await ctx.db.insert("videos", {
      title: args.title,
      url: args.url,
      description: args.description,
      thumbnail: args.thumbnail,
      category: args.category,
      embeddings: args.embeddings,
    });
    return video;
  },
});

// 4. Add a new video and generate embeddings
export const addVideo = action({
  args: {
    title: v.string(),
    url: v.string(),
    description: v.string(),
    thumbnail: v.string(),
    category: v.string(),
    secret: v.string(),
  },
  handler: async (ctx, args) => {
    // Checked first, so a wrong key never costs a Voyage call.
    // Unset ADD_VIDEO_SECRET rejects every upload.
    const expected = process.env.ADD_VIDEO_SECRET;
    if (!expected || args.secret !== expected) {
      throw new ConvexError("Invalid upload key");
    }

    if (
      !args.title ||
      !args.url ||
      !args.description ||
      !args.thumbnail ||
      !args.category
    ) {
      throw new ConvexError("Missing required fields");
    }

    checkHttpsUrl(args.url, "Video URL");
    const thumbnail = checkHttpsUrl(args.thumbnail, "Thumbnail URL");
    if (!IMAGE_HOSTS.includes(thumbnail.hostname)) {
      throw new ConvexError(
        `Thumbnail must be hosted on: ${IMAGE_HOSTS.join(", ")}`
      );
    }

    const embeddings = await embedd(args.title);
    await ctx.runMutation(internal.video.insertVideos, {
      title: args.title,
      url: args.url,
      description: args.description,
      thumbnail: args.thumbnail,
      category: args.category,
      embeddings: embeddings,
    });

    return true;
  },
});

// 5. Fetch all videos
export const allVideos = query({
  args: {},
  handler: async (ctx) => {
    // shortcut: returns the first 500 videos, switch to .paginate() when the library grows past that
    const videos = await ctx.db.query("videos").take(500);
    return videos.map(withoutEmbeddings);
  },
});

// 6. Fetch a single video by ID
export const getVideo = query({
  // Plain string, not v.id(): a bad id from the URL returns null instead of throwing.
  args: { id: v.string() },
  handler: async (ctx, args) => {
    const id = ctx.db.normalizeId("videos", args.id);
    if (!id) return null;
    const video = await ctx.db.get("videos", id);
    return video && withoutEmbeddings(video);
  },
});
