/** @type {import('next').NextConfig} */
const nextConfig = {
    experimental: {
  serverActions: {
      bodySizeLimit: '6mb',
    allowedOrigins: process.env.CODESPACES === 'true'
      && process.env.NODE_ENV === 'development'
      ? [
          'localhost:3000',
          'potential-waddle-4q9rjww69p47h55vg-3000.app.github.dev',
        ]
      : [],
  },
},
  allowedDevOrigins: [
    'potential-waddle-4q9rjww69p47h55vg-3000.app.github.dev',
  ],

  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ]
  },
}

export default nextConfig
