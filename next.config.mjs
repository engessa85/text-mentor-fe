/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    FLASK_BACKEND_URL: process.env.FLASK_BACKEND_URL || '',
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    domains: ['localhost'],
    unoptimized: true,
  },
}

export default nextConfig
