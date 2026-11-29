import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  allowedDevOrigins: [
    "192.168.0.71",
    "192.168.0.71.nip.io",
  ],
  experimental: {
    agentFeedback: true,
    agentUpgrade: false,
  },
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com', // Разрешаем аватарки от Google
      },
    ],
  },
};

export default nextConfig;
