import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')
const apiOrigin = process.env.API_ORIGIN ?? 'http://127.0.0.1:4000'

if (process.env.NODE_ENV === 'production' && !process.env.API_ORIGIN) {
  throw new Error(
    'API_ORIGIN is required in production. On Render set it on aumet-help-web to the API URL, e.g. https://aumet-help-api.onrender.com',
  )
}

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@aumet-help/shared'],
  async rewrites() {
    return [
      {
        source: '/v1/:path*',
        destination: `${apiOrigin}/v1/:path*`,
      },
    ]
  },
}

export default withNextIntl(nextConfig)
