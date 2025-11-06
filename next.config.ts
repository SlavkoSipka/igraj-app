import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Standalone output za bolju kompatibilnost sa Netlify
  output: 'standalone',
  
  // Netlify besplatni tier nema Next.js Image Optimization
  images: {
    unoptimized: true,
  },
  
  // Optimizacija za production
  reactStrictMode: true,
  
  // Prevent issues sa experimental features
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
};

export default nextConfig;
