import type { NextConfig } from 'next';
const nextConfig: NextConfig = {
  output: 'standalone',
  serverExternalPackages: ['@react-pdf/renderer'],
  async rewrites() {
    return [
      { source: '/mindmap', destination: '/mindmap/index.html' },
      { source: '/mgt6705', destination: '/mgt6705/index.html' },
    ];
  },
};
export default nextConfig;
