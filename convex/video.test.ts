/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "./_generated/api";
import schema from "./schema";

// No real Voyage calls in tests: every text gets the same 1024-number vector.
vi.mock("./lib/embedd", () => ({
  embedd: vi.fn(async () => Array(1024).fill(0.1)),
}));

// Every Convex module except type files and tests. (The extglob pattern from the
// Convex docs matches nothing under Vite 8.)
const modules = import.meta.glob([
  "./**/*.{ts,js}",
  "!./**/*.d.ts",
  "!./**/*.test.ts",
]);

const SECRET = "test-secret";
const valid = {
  title: "Learn Python",
  url: "https://www.youtube.com/watch?v=abc",
  description: "A course",
  thumbnail: "https://i.ytimg.com/vi/abc/hqdefault.jpg",
  category: "Coding",
  secret: SECRET,
};

describe("addVideo", () => {
  beforeEach(() => vi.stubEnv("ADD_VIDEO_SECRET", SECRET));
  afterEach(() => vi.unstubAllEnvs());

  it("stores a valid video, without sending embeddings back to clients", async () => {
    const t = convexTest(schema, modules);
    await t.action(api.video.addVideo, valid);
    const videos = await t.query(api.video.allVideos);
    expect(videos).toHaveLength(1);
    expect(videos[0].title).toBe("Learn Python");
    expect(videos[0]).not.toHaveProperty("embeddings");
  });

  it.each([
    ["wrong key", { secret: "nope" }, "Invalid upload key"],
    ["empty title", { title: "" }, "Missing required fields"],
    ["thumbnail not a URL", { thumbnail: "abc" }, "Thumbnail URL is not a valid URL"],
    ["http thumbnail", { thumbnail: "http://i.ytimg.com/x.jpg" }, "Thumbnail URL must start with https://"],
    ["thumbnail on other host", { thumbnail: "https://evil.example/x.jpg" }, "Thumbnail must be hosted on"],
    ["javascript: video URL", { url: "javascript:alert(1)" }, "Video URL must start with https://"],
  ])("rejects %s and writes nothing", async (_name, change, message) => {
    const t = convexTest(schema, modules);
    await expect(t.action(api.video.addVideo, { ...valid, ...change })).rejects.toThrow(message);
    expect(await t.query(api.video.allVideos)).toHaveLength(0);
  });

  it("rejects every upload when ADD_VIDEO_SECRET is not set", async () => {
    vi.stubEnv("ADD_VIDEO_SECRET", "");
    const t = convexTest(schema, modules);
    await expect(t.action(api.video.addVideo, { ...valid, secret: "" })).rejects.toThrow("Invalid upload key");
  });
});

describe("getVideo", () => {
  it("returns null for an id that is not a video id", async () => {
    const t = convexTest(schema, modules);
    expect(await t.query(api.video.getVideo, { id: "abc" })).toBeNull();
  });
});
