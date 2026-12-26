import type { Metadata } from "next";
import { Instrument_Sans, Newsreader } from "next/font/google";
import "./globals.css";
import { ConvexClientProvider } from "@/components/providers/ConvexClientProvider";
import { Footer } from "@/components/Footer";

// Self-hosted at build time by next/font: no request to Google from visitors.
const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-newsreader",
});
const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument-sans",
});

export const metadata: Metadata = {
  title: {
    default: "RecSys — a video library you search by meaning",
    template: "%s · RecSys",
  },
  description:
    "A powerful and flexible recommendation engine designed to provide personalized suggestions based on user preferences and behavior.",
  openGraph: {
    url: "https://custom-recommendation-system.vercel.app/",
    type: "website",
    title: "Next-Gen Recommendation System",
    description:
      "A powerful and flexible recommendation engine designed to provide personalized suggestions based on user preferences and behavior.",
    images: [
      {
        url: "https://ogcdn.net/6064b869-74ed-4eb9-b76c-0b701ffe7e6b/v4//Next-Gen%20Recommendation%20System/https%3A%2F%2Fopengraph.b-cdn.net%2Fproduction%2Fimages%2F1dd5f177-81bc-4195-ad64-3e3309df0089.png%3Ftoken%3D6Yeks06FhLPQrYtB1QfJfLjwtoVK0J_aBnRQKIsSYbY%26height%3D715%26width%3D914%26expires%3D33267249042/og.png",
        width: 914,
        height: 715,
        alt: "Dynamic image for Open Graph",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@asim_ar007",
    title: "Next-Gen Recommendation System",
    description:
      "A powerful and flexible recommendation engine designed to provide personalized suggestions based on user preferences and behavior.",
    images:
      "https://ogcdn.net/6064b869-74ed-4eb9-b76c-0b701ffe7e6b/v4//Next-Gen%20Recommendation%20System/https%3A%2F%2Fopengraph.b-cdn.net%2Fproduction%2Fimages%2F1dd5f177-81bc-4195-ad64-3e3309df0089.png%3Ftoken%3D6Yeks06FhLPQrYtB1QfJfLjwtoVK0J_aBnRQKIsSYbY%26height%3D715%26width%3D914%26expires%3D33267249042/og.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${newsreader.variable} ${instrumentSans.variable}`}>
      {/* Browser extensions (e.g. Grammarly) add attributes to <body> before hydration. */}
      <body className="min-h-screen flex flex-col" suppressHydrationWarning>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-ink focus:text-paper focus:px-4 focus:py-2"
        >
          Skip to content
        </a>
        <ConvexClientProvider>
          <div className="flex-1">{children}</div>
          <Footer />
        </ConvexClientProvider>
      </body>
    </html>
  );
}
