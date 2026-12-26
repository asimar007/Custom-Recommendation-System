import type { Metadata } from "next";
import { fetchQuery } from "convex/nextjs";
import { api } from "../../../convex/_generated/api";
import { Masthead } from "@/components/Masthead";
import { UploadForm } from "@/components/UploadForm";

export const metadata: Metadata = { title: "Submit a video" };

export default async function AddVideoPage() {
  const categories = await fetchQuery(api.video.listCategories, {});
  return (
    <>
      <Masthead categories={categories} />
      <main id="main" className="mx-auto max-w-6xl px-5 sm:px-8 pt-10">
        <div className="max-w-2xl">
          <p className="kicker text-accent">Submissions</p>
          <h1 className="mt-3 font-serif text-4xl sm:text-5xl tracking-tight">Submit a video</h1>
          <p className="mt-4 text-lg text-muted">
            Add a video to the library. Its title is turned into an embedding, so readers can find
            it by meaning rather than by exact words.
          </p>
          <div className="mt-10 border-t border-ink pt-8">
            <UploadForm categories={categories} />
          </div>
        </div>
      </main>
    </>
  );
}
