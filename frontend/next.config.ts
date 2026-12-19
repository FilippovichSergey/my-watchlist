import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // next dev would write an AGENTS.md into the project
  agentRules: false,
  experimental: { agentUpgrade: false },
  images: {
    // The optimizer is public and its work is the owner's to pay for, so it takes only what the pages ask
    // for: TMDB posters of the one size the backend serves (tmdb.image-base-url), in a few widths.
    remotePatterns: [{ protocol: "https", hostname: "image.tmdb.org", port: "", pathname: "/t/p/w500/**", search: "" }],
    localPatterns: [],
    qualities: [75],
    imageSizes: [96, 128, 256, 384],
    deviceSizes: [640],
  },
  async headers() {
    // No other site may show these pages in a frame and lay its own buttons over the admin's
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
};

export default nextConfig;
