import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Merging modules puts a second copy of the video encoder's library in the bundle.
  // The copies can't share data, and videos with sound fail to export.
  experimental: { turbopackScopeHoisting: false },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
