import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin('./src/i18n/request/request.ts')
const apiOrigin = process.env.API_ORIGIN ?? 'http://127.0.0.1:4000'

const lanDevOrigins = [
  '192.168.*.*',
  '10.*.*.*',
  ...Array.from({ length: 16 }, (_, index) => `172.${16 + index}.*.*`),
]

const nextConfig: NextConfig = {
  reactStrictMode: true,
  trailingSlash: true,
  transpilePackages: ['@it-support/shared'],
  allowedDevOrigins: lanDevOrigins,
  async rewrites() {
    return [
      {
        source: '/health',
        destination: `${apiOrigin}/health`,
      },
      {
        source: '/v1/:path*',
        destination: `${apiOrigin}/v1/:path*`,
      },
    ]
  },
}

export default withNextIntl(nextConfig)
