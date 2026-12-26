import Link from "next/link";

// Unknown routes and bad video ids (notFound() in /videos/[id]).
export default function NotFound() {
  return (
    <main id="main" className="mx-auto max-w-6xl px-5 sm:px-8 pt-24">
      <Link href="/" className="font-serif text-3xl">
        RecSys
      </Link>
      <p className="kicker mt-16 text-accent">404</p>
      <h1 className="mt-3 max-w-2xl font-serif text-5xl sm:text-6xl tracking-tight text-balance">
        This page isn’t in the library.
      </h1>
      <p className="mt-6 text-lg text-muted">
        The link may be old, or the video was removed.{" "}
        <Link href="/" className="text-ink underline underline-offset-4 hover:text-accent">
          Back to the front page
        </Link>
        .
      </p>
    </main>
  );
}
