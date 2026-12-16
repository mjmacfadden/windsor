import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Handwritten notes are sent to the server as images (up to 3 MB, about 4 MB
    // as text). The default limit for Server Actions is 1 MB.
    serverActions: { bodySizeLimit: "5mb" },
  },
};

export default nextConfig;
