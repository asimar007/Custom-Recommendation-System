import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Matches the Convex runtime (see node_modules/convex/docs/testing/convex-test.mdx).
    environment: "edge-runtime",
    include: ["convex/**/*.test.ts"],
  },
});
