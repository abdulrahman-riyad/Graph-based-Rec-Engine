import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Enable standalone output for Docker deployments
  output: 'standalone',
  typescript: {
    // Report TypeScript errors but don't fail the build
    ignoreBuildErrors: false,
  },
  eslint: {
    // Report ESLint errors but don't fail the build
    ignoreDuringBuilds: false,
  },
  // Image optimization settings
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
}

export default nextConfig