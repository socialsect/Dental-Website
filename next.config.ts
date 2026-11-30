import type { NextConfig } from "next";

// Static export so the site can be hosted on GitHub Pages later.
// Set NEXT_PUBLIC_BASE_PATH="/repo-name" when deploying to a project page.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath: basePath || undefined,
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  devIndicators: false,
};

export default nextConfig;
