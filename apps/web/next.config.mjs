/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@jukebox/types', '@jukebox/ui'],
  allowedDevOrigins: ['127.0.0.1'],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'i.scdn.co'
      },
      {
        protocol: 'https',
        hostname: 'mosaic.scdn.co'
      }
    ]
  }
};

export default nextConfig;
