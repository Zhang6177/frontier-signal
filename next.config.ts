import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

const nextConfig: NextConfig = {
  // Static export for GitHub Pages deployment
  output: "export",
  // GitHub Pages serves the site under /frontier-signal/
  basePath: isProd ? "/frontier-signal" : "",
  assetPrefix: isProd ? "/frontier-signal/" : "",
  // Ensure /frontier-signal/ URLs so relative fetches (snapshots/) resolve
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
