"use server";

import { redirect } from "next/navigation";
import { fetchAction } from "convex/nextjs";
import { ConvexError } from "convex/values";
import { api } from "../../../convex/_generated/api";

const FIELDS = ["title", "url", "description", "thumbnail", "category"] as const;
type Field = (typeof FIELDS)[number];

export type UploadState = {
  error?: string;
  // What the visitor typed, so a failed upload does not clear the form.
  // The upload key is deliberately not echoed back into the page.
  values: Partial<Record<Field, string>>;
};

// Used with useActionState: receives the previous state and the submitted form.
// Works without client JavaScript too (plain form POST).
export async function submitVideo(_prev: UploadState, formData: FormData): Promise<UploadState> {
  const read = (name: string) => {
    const value = formData.get(name);
    return typeof value === "string" ? value.trim() : "";
  };
  const values = Object.fromEntries(FIELDS.map((field) => [field, read(field)])) as Record<Field, string>;

  let id: string;
  try {
    id = await fetchAction(api.video.addVideo, { ...values, secret: read("secret") });
  } catch (error) {
    if (error instanceof ConvexError) return { error: String(error.data), values };
    console.error("addVideo failed:", error);
    return { error: "Upload failed. Please try again in a minute.", values };
  }
  // Outside try/catch: redirect() works by throwing.
  redirect(`/videos/${id}`);
}
