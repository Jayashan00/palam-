import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    // Photos are served straight from the Pexels CDN through a custom loader
    // (see src/components/photo.tsx), so no image optimisation quota is used.
    remotePatterns: [{ protocol: 'https', hostname: 'images.pexels.com' }],
  },
};

export default nextConfig;
