import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  allowedDevOrigins: [
    "192.168.0.71",
    "10.10.70.189",
    "192.168.0.71.nip.io",
    "10.10.70.181.nip.io",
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
        hostname: 'ui-avatars.com',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com', // Чтобы аватарки Google тоже работали
      },
    ],
  },
};

export default nextConfig;
