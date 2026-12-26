import { IMAGE_HOSTS } from "./src/lib/imageHosts.mjs";

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Only these hosts go through the image optimizer, so it can't be used
    // to fetch and resize images from any site.
    remotePatterns: IMAGE_HOSTS.map((hostname) => ({
      protocol: "https",
      hostname,
      pathname: "/**",
    })),
  },
};

export default nextConfig;
