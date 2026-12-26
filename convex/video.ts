import { ConvexError, v } from "convex/values";
import { paginationOptsValidator, type PaginationResult } from "convex/server";
import { ActionCache } from "@convex-dev/action-cache";
import {
  type ActionCtx,
  action,
  internalAction,
  internalMutation,
  internalQuery,
  query,
} from "./_generated/server";
import { components, internal } from "./_generated/api";
import { Doc, Id } from "./_generated/dataModel";
import { embedd } from "./lib/embedd";
import { IMAGE_HOSTS } from "../src/lib/imageHosts.mjs";

// What clients get: a video without its embedding (1,024 numbers only search needs).
export type VideoSummary = Omit<Doc<"videos">, "embeddings">;
// A search or related-video result. score: similarity from 0 (unrelated) to 1 (same meaning).
export type ScoredVideo = VideoSummary & { score: number };

const SEARCH_LIMIT = 12;
const RELATED_LIMIT = 6;
const MAX_QUERY_LENGTH = 200;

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

// ---------------------------------------------------------------------------
// Reading videos
// ---------------------------------------------------------------------------

// Newest first, one page at a time. With a category, reads through the by_category index.
export const listVideos = query({
  args: { paginationOpts: paginationOptsValidator, category: v.optional(v.string()) },
  handler: async (ctx, { paginationOpts, category }): Promise<PaginationResult<VideoSummary>> => {
    const videos = category
      ? ctx.db.query("videos").withIndex("by_category", (q) => q.eq("category", category))
      : ctx.db.query("videos");
    const result = await videos.order("desc").paginate(paginationOpts);
    return { ...result, page: result.page.map(withoutEmbeddings) };
  },
});

// Distinct categories, sorted. Walks the by_category index and jumps past each
// category, so it reads one document per category, not one per video.
export const listCategories = query({
  args: {},
  handler: async (ctx): Promise<string[]> => {
    const categories: string[] = [];
    let next = await ctx.db.query("videos").withIndex("by_category").first();
    while (next !== null && categories.length < 100) {
      const current = next.category;
      categories.push(current);
      next = await ctx.db
        .query("videos")
        .withIndex("by_category", (q) => q.gt("category", current))
        .first();
    }
    return categories;
  },
});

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

// Keeps the order of `ids` and skips ids that no longer exist.
export const getVideosByIds = internalQuery({
  args: { ids: v.array(v.id("videos")) },
  handler: async (ctx, { ids }): Promise<VideoSummary[]> => {
    const videos: VideoSummary[] = [];
    for (const id of ids) {
      const video = await ctx.db.get("videos", id);
      if (video) videos.push(withoutEmbeddings(video));
    }
    return videos;
  },
});

// The stored embedding of one video, or null for a bad or missing id.
export const getEmbedding = internalQuery({
  args: { id: v.string() },
  handler: async (ctx, args): Promise<{ id: Id<"videos">; embedding: number[] } | null> => {
    const id = ctx.db.normalizeId("videos", args.id);
    if (!id) return null;
    const video = await ctx.db.get("videos", id);
    return video && { id, embedding: video.embeddings };
  },
});

// ---------------------------------------------------------------------------
// Search
// ---------------------------------------------------------------------------

// Embeds one search text. Called only through embeddingCache.
export const embedQuery = internalAction({
  args: { text: v.string() },
  handler: async (_ctx, { text }): Promise<number[]> => embedd(text),
});

// Same text within 7 days: the stored vector is returned, no Voyage call.
// Rename `name` when the embedding model changes, so old vectors are not reused.
const embeddingCache = new ActionCache(components.actionCache, {
  action: internal.video.embedQuery,
  name: "voyage-01-query-v1",
  ttl: 1000 * 60 * 60 * 24 * 7,
});

// Vector results -> full videos with scores, in score order.
async function withScores(
  ctx: ActionCtx,
  results: { _id: Id<"videos">; _score: number }[]
): Promise<ScoredVideo[]> {
  const videos: VideoSummary[] = await ctx.runQuery(internal.video.getVideosByIds, {
    ids: results.map((r) => r._id),
  });
  const scores = new Map(results.map((r) => [r._id, r._score]));
  // Cosine similarity can dip below 0 for unrelated text; the UI shows 0–100%.
  return videos.map((video) => ({
    ...video,
    score: Math.min(1, Math.max(0, scores.get(video._id) ?? 0)),
  }));
}

export const searchVideos = action({
  args: { query: v.string(), category: v.optional(v.string()) },
  handler: async (ctx, args): Promise<ScoredVideo[]> => {
    const text = args.query.trim().toLowerCase().slice(0, MAX_QUERY_LENGTH);
    if (!text) return [];

    const vector: number[] = await embeddingCache.fetch(ctx, { text });
    const category = args.category;
    const results = await ctx.vectorSearch("videos", "by_search", {
      vector,
      limit: SEARCH_LIMIT,
      filter: category ? (q) => q.eq("category", category) : undefined,
    });
    return withScores(ctx, results);
  },
});

// Videos similar to one video, using its stored embedding: no Voyage call.
export const relatedVideos = action({
  args: { id: v.string() },
  handler: async (ctx, args): Promise<ScoredVideo[]> => {
    const source = await ctx.runQuery(internal.video.getEmbedding, { id: args.id });
    if (!source) return [];

    const results = await ctx.vectorSearch("videos", "by_search", {
      vector: source.embedding,
      limit: RELATED_LIMIT + 1, // +1: the video itself is always the closest match
    });
    const others = results.filter((r) => r._id !== source.id).slice(0, RELATED_LIMIT);
    return withScores(ctx, others);
  },
});

// ---------------------------------------------------------------------------
// Writing videos
// ---------------------------------------------------------------------------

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

    return await ctx.db.insert("videos", {
      title: args.title,
      url: args.url,
      description: args.description,
      thumbnail: args.thumbnail,
      category: args.category,
      embeddings: args.embeddings,
    });
  },
});

// Returns the new video's id.
export const addVideo = action({
  args: {
    title: v.string(),
    url: v.string(),
    description: v.string(),
    thumbnail: v.string(),
    category: v.string(),
    secret: v.string(),
  },
  handler: async (ctx, args): Promise<Id<"videos">> => {
    // Checked first, so a wrong key never costs a Voyage call.
    // Unset ADD_VIDEO_SECRET rejects every upload.
    const expected = process.env.ADD_VIDEO_SECRET;
    if (!expected || args.secret !== expected) {
      throw new ConvexError("Invalid upload key");
    }

    const title = args.title.trim();
    const description = args.description.trim();
    const category = args.category.trim();
    if (!title || !args.url || !description || !args.thumbnail || !category) {
      throw new ConvexError("Missing required fields");
    }

    checkHttpsUrl(args.url, "Video URL");
    const thumbnail = checkHttpsUrl(args.thumbnail, "Thumbnail URL");
    if (!IMAGE_HOSTS.includes(thumbnail.hostname)) {
      throw new ConvexError(`Thumbnail must be hosted on: ${IMAGE_HOSTS.join(", ")}`);
    }

    const embeddings = await embedd(title);
    return await ctx.runMutation(internal.video.insertVideos, {
      title,
      url: args.url,
      description,
      thumbnail: args.thumbnail,
      category,
      embeddings,
    });
  },
});

// ---------------------------------------------------------------------------
// Deprecated: still called by the frontend running in production.
// Remove once production runs the new frontend (listVideos / searchVideos).
// ---------------------------------------------------------------------------

export const allVideos = query({
  args: {},
  handler: async (ctx) => {
    const videos = await ctx.db.query("videos").take(500);
    return videos.map(withoutEmbeddings);
  },
});

export const similarVideos = action({
  args: { query: v.string() },
  handler: async (ctx, args): Promise<VideoSummary[]> => {
    const vector = await embedd(args.query);
    const results = await ctx.vectorSearch("videos", "by_search", { vector, limit: 6 });
    return await ctx.runQuery(internal.video.getVideosByIds, {
      ids: results.map((r) => r._id),
    });
  },
});
