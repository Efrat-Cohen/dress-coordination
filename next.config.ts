import type { NextConfig } from "next";
import { APP_BASE_PATH } from "./lib/app-config";

const nextConfig: NextConfig = {
  basePath: APP_BASE_PATH,
  async redirects() {
    return [
      {
        source: "/",
        destination: APP_BASE_PATH,
        permanent: false,
        basePath: false,
      },
    ];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "firebasestorage.googleapis.com" },
      { protocol: "https", hostname: "res.cloudinary.com" },
    ],
  },
};

export default nextConfig;
