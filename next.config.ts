import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "davgdipioxtgaasoehpb.supabase.co",
      },
    ],
  },
};

export default nextConfig;
