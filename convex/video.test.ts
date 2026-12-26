/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import actionCacheTest from "@convex-dev/action-cache/test";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api, internal } from "./_generated/api";
import schema from "./schema";
import { embedd } from "./lib/embedd";

// No real Voyage calls in tests. Every text embeds to the same direction as `vec(1, 0)`.
vi.mock("./lib/embedd", () => ({
  embedd: vi.fn(async () => vec(1, 0)),
}));

// Every Convex module except type files and tests. (The extglob pattern from the
// Convex docs matches nothing under Vite 8.)
const modules = import.meta.glob([
  "./**/*.{ts,js}",
  "!./**/*.d.ts",
  "!./**/*.test.ts",
]);

// A 1024-number vector pointing mostly along x (dimension 0) and/or y (dimension 1).
function vec(x: number, y: number): number[] {
  const v = Array(1024).fill(0);
  v[0] = x;
  v[1] = y;
  return v;
}

function setup() {
  const t = convexTest(schema, modules);
  actionCacheTest.register(t);
  return t;
}

type T = ReturnType<typeof setup>;

async function insert(t: T, title: string, category: string, embeddings = vec(1, 0)) {
  return await t.mutation(internal.video.insertVideos, {
    title,
    url: "https://www.youtube.com/watch?v=x",
    description: `About ${title}`,
    thumbnail: "https://i.ytimg.com/vi/x/hqdefault.jpg",
    category,
    embeddings,
  });
}

const SECRET = "test-secret";
const valid = {
  title: "Learn Python",
  url: "https://www.youtube.com/watch?v=abc",
  description: "A course",
  thumbnail: "https://i.ytimg.com/vi/abc/hqdefault.jpg",
  category: "Coding",
  secret: SECRET,
};

beforeEach(() => vi.mocked(embedd).mockClear());

describe("addVideo", () => {
  beforeEach(() => vi.stubEnv("ADD_VIDEO_SECRET", SECRET));
  afterEach(() => vi.unstubAllEnvs());

  it("stores a valid video and returns its id", async () => {
    const t = setup();
    const id = await t.action(api.video.addVideo, valid);
    const video = await t.query(api.video.getVideo, { id });
    expect(video?.title).toBe("Learn Python");
    expect(video).not.toHaveProperty("embeddings");
  });

  it.each([
    ["wrong key", { secret: "nope" }, "Invalid upload key"],
    ["empty title", { title: "  " }, "Missing required fields"],
    ["thumbnail not a URL", { thumbnail: "abc" }, "Thumbnail URL is not a valid URL"],
    ["http thumbnail", { thumbnail: "http://i.ytimg.com/x.jpg" }, "Thumbnail URL must start with https://"],
    ["thumbnail on other host", { thumbnail: "https://evil.example/x.jpg" }, "Thumbnail must be hosted on"],
    ["javascript: video URL", { url: "javascript:alert(1)" }, "Video URL must start with https://"],
  ])("rejects %s and writes nothing", async (_name, change, message) => {
    const t = setup();
    await expect(t.action(api.video.addVideo, { ...valid, ...change })).rejects.toThrow(message);
    const { page } = await t.query(api.video.listVideos, {
      paginationOpts: { numItems: 10, cursor: null },
    });
    expect(page).toHaveLength(0);
    expect(embedd).not.toHaveBeenCalled();
  });

  it("rejects every upload when ADD_VIDEO_SECRET is not set", async () => {
    vi.stubEnv("ADD_VIDEO_SECRET", "");
    const t = setup();
    await expect(t.action(api.video.addVideo, { ...valid, secret: "" })).rejects.toThrow(
      "Invalid upload key"
    );
  });
});

describe("getVideo", () => {
  it("returns null for an id that is not a video id", async () => {
    const t = setup();
    expect(await t.query(api.video.getVideo, { id: "abc" })).toBeNull();
  });
});

describe("listVideos", () => {
  it("pages newest first and filters by category", async () => {
    const t = setup();
    await insert(t, "Python", "Coding");
    await insert(t, "Japan", "Travel");
    await insert(t, "TypeScript", "Coding");

    const first = await t.query(api.video.listVideos, {
      paginationOpts: { numItems: 2, cursor: null },
    });
    expect(first.page.map((v) => v.title)).toEqual(["TypeScript", "Japan"]);
    expect(first.isDone).toBe(false);
    expect(first.page[0]).not.toHaveProperty("embeddings");

    const second = await t.query(api.video.listVideos, {
      paginationOpts: { numItems: 2, cursor: first.continueCursor },
    });
    expect(second.page.map((v) => v.title)).toEqual(["Python"]);

    const coding = await t.query(api.video.listVideos, {
      paginationOpts: { numItems: 10, cursor: null },
      category: "Coding",
    });
    expect(coding.page.map((v) => v.title)).toEqual(["TypeScript", "Python"]);
  });
});

describe("listCategories", () => {
  it("returns each category once, sorted", async () => {
    const t = setup();
    await insert(t, "a", "Travel");
    await insert(t, "b", "Coding");
    await insert(t, "c", "Travel");
    await insert(t, "d", "History");
    expect(await t.query(api.video.listCategories, {})).toEqual(["Coding", "History", "Travel"]);
  });
});

describe("relatedVideos", () => {
  it("uses the stored embedding, excludes the video itself, and never calls Voyage", async () => {
    const t = setup();
    const source = await insert(t, "Source", "Coding", vec(1, 0));
    await insert(t, "Close", "Coding", vec(0.9, 0.1));
    await insert(t, "Far", "Travel", vec(0, 1));

    const related = await t.action(api.video.relatedVideos, { id: source });
    expect(related.map((v) => v.title)).toEqual(["Close", "Far"]);
    expect(related[0].score).toBeGreaterThan(related[1].score);
    expect(embedd).not.toHaveBeenCalled();
  });

  it("returns [] for a bad id", async () => {
    const t = setup();
    expect(await t.action(api.video.relatedVideos, { id: "abc" })).toEqual([]);
  });
});

describe("searchVideos", () => {
  it("ranks by similarity with scores between 0 and 1", async () => {
    const t = setup();
    await insert(t, "Far", "Travel", vec(0, 1));
    await insert(t, "Match", "Coding", vec(1, 0));

    const results = await t.action(api.video.searchVideos, { query: "python" });
    expect(results.map((v) => v.title)).toEqual(["Match", "Far"]);
    for (const { score } of results) {
      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(1);
    }
  });

  it("filters by category", async () => {
    const t = setup();
    await insert(t, "Match", "Coding", vec(1, 0));
    await insert(t, "Trip", "Travel", vec(1, 0));
    const results = await t.action(api.video.searchVideos, { query: "x", category: "Travel" });
    expect(results.map((v) => v.title)).toEqual(["Trip"]);
  });

  it("calls Voyage once for the same text searched twice", async () => {
    const t = setup();
    await insert(t, "Match", "Coding");
    await t.action(api.video.searchVideos, { query: "Python" });
    await t.action(api.video.searchVideos, { query: "  python " });
    expect(embedd).toHaveBeenCalledTimes(1);
  });

  it("returns [] for an empty query without calling Voyage", async () => {
    const t = setup();
    expect(await t.action(api.video.searchVideos, { query: "   " })).toEqual([]);
    expect(embedd).not.toHaveBeenCalled();
  });
});
