import { VoyageEmbeddings } from "@langchain/community/embeddings/voyage";

// Pinned on purpose: stored vectors only match vectors from the same model.
// Changing it means re-embedding every stored video.
const MODEL = "voyage-01";

// Created on first use, not at import, so deploying without the key still works.
let client: VoyageEmbeddings | undefined;

export const embedd = async (text: string) => {
  if (!client) {
    const apiKey = process.env.VOYAGEAI_API_KEY;
    if (!apiKey) {
      throw new Error("VOYAGEAI_API_KEY is not set in the Convex environment");
    }
    client = new VoyageEmbeddings({
      apiKey,
      modelName: MODEL,
      inputType: "document",
    });
  }
  return client.embedQuery(text);
};
