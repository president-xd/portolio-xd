import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  compress: true,
  images: { formats: ['image/avif', 'image/webp'] },
  outputFileTracingIncludes: { '/*': ['./ABOUT.md', './content/**/*.md'] },
  experimental: { optimizePackageImports: ['lucide-react'], cpus: 2 },
};

export default nextConfig;
