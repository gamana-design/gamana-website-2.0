import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // The owner can point any image field at an external URL from /admin,
    // so accept all https hosts; Supabase Storage is the primary source.
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "localhost" },
    ],
  },
};

export default nextConfig;
