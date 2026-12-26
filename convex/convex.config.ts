import { defineApp } from "convex/server";
import actionCache from "@convex-dev/action-cache/convex.config.js";

const app = defineApp();
// Caches search-query embeddings so repeated searches skip the Voyage API.
app.use(actionCache);

export default app;
