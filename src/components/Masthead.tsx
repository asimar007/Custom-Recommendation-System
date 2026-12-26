import Form from "next/form";
import Link from "next/link";
import { FiSearch } from "react-icons/fi";
import { CategoryBar } from "@/components/CategoryBar";

interface MastheadProps {
  categories: string[];
  query?: string;
  category?: string;
}

// Search is a GET form to "/": the query lives in the URL (?q=…), so results are
// shareable and Back works. next/form navigates client-side once JS has loaded.
export const Masthead = ({ categories, query, category }: MastheadProps) => (
  <header className="mx-auto max-w-6xl px-5 sm:px-8 pt-8">
    <div className="flex items-start justify-between gap-6">
      <div>
        <Link href="/" className="font-serif text-4xl sm:text-5xl tracking-tight leading-none">
          RecSys
        </Link>
        <p className="mt-2 font-serif italic text-muted">
          A video library you search by meaning.
        </p>
      </div>
      <Link
        href="/add-video"
        className="kicker mt-2 shrink-0 border-b border-ink pb-0.5 transition-colors hover:border-accent hover:text-accent"
      >
        Submit a video
      </Link>
    </div>

    <Form action="/" role="search" className="mt-8 mb-5 flex items-center gap-3 border-b-2 border-ink">
      {category && <input type="hidden" name="category" value={category} />}
      <label htmlFor="search" className="sr-only">
        Search videos
      </label>
      <input
        id="search"
        name="q"
        type="search"
        defaultValue={query}
        placeholder="Search by meaning — try “learn to code” or “mountain trips”"
        className="w-full bg-transparent py-3 font-serif text-xl sm:text-2xl placeholder:text-muted/70 focus:outline-none"
      />
      <button type="submit" aria-label="Search" className="p-2 text-ink transition-colors hover:text-accent">
        <FiSearch size={22} />
      </button>
    </Form>

    <CategoryBar categories={categories} active={category} query={query} />
  </header>
);
