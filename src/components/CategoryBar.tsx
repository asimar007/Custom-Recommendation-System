import Link from "next/link";
import { fetchQuery } from "convex/nextjs";
import { api } from "../../convex/_generated/api";

interface CategoryBarProps {
  active?: string;
  query?: string;
}

// Link to the home page with this search and category; keeps the search text.
function href(query: string | undefined, category: string | undefined) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (category) params.set("category", category);
  const search = params.toString();
  return search ? `/?${search}` : "/";
}

// Newspaper-style section bar. Plain links, so the category lives in the URL.
// Loads its own categories, so this fetch runs in parallel with the page's own data
// instead of before it.
export async function CategoryBar({ active, query }: CategoryBarProps) {
  const categories = await fetchQuery(api.video.listCategories, {});
  return (
    <nav aria-label="Categories" className="border-y border-rule">
      <ul className="flex gap-6 overflow-x-auto py-3 whitespace-nowrap [scrollbar-width:none]">
        {[undefined, ...categories].map((category) => {
          const isActive = category === active;
          return (
            <li key={category ?? "all"}>
              <Link
                href={href(query, category)}
                aria-current={isActive ? "page" : undefined}
                className={`kicker border-b-2 pb-1 transition-colors ${
                  isActive
                    ? "border-accent text-accent"
                    : "border-transparent text-muted hover:text-ink"
                }`}
              >
                {category ?? "All"}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
