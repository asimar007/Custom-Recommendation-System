import { FaGithub, FaLinkedin, FaUser } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";

const LINKS = [
  { href: "https://github.com/asimar007/Custom-Recommendation-System", label: "GitHub repository", Icon: FaGithub },
  { href: "https://www.linkedin.com/in/asimar007/", label: "LinkedIn", Icon: FaLinkedin },
  { href: "https://x.com/asim_ar007", label: "X (Twitter)", Icon: FaXTwitter },
  { href: "https://asimsk.online/", label: "Personal website", Icon: FaUser },
];

// Colophon: how the library is made, and where to find its maker.
export const Footer = () => (
  <footer className="mt-24 border-t border-ink">
    <div className="mx-auto max-w-6xl px-5 sm:px-8 py-10 grid gap-6 sm:grid-cols-[1fr_auto] sm:items-end">
      <div>
        <p className="font-serif text-2xl">RecSys</p>
        <p className="mt-2 max-w-md text-sm text-muted">
          Set in Newsreader and Instrument Sans. Search by meaning with Voyage AI
          embeddings and Convex vector search; built with Next.js.
        </p>
        <p className="mt-4 kicker text-muted">© {new Date().getFullYear()} RecSys</p>
      </div>
      <ul className="flex gap-5">
        {LINKS.map(({ href, label, Icon }) => (
          <li key={href}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className="text-muted transition-colors hover:text-accent"
            >
              <Icon size={18} />
            </a>
          </li>
        ))}
      </ul>
    </div>
  </footer>
);
