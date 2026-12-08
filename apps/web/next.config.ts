import type { NextConfig } from 'next';

const config: NextConfig = {
  transpilePackages: ['@estacao/integrations', '@estacao/domain', '@estacao/metrics', '@estacao/ui'],
  poweredByHeader: false,
};

export default config;
