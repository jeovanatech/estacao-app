import type { NextConfig } from 'next';

const config: NextConfig = {
  transpilePackages: ['@estacao/domain', '@estacao/metrics', '@estacao/ui'],
  poweredByHeader: false,
};

export default config;
