/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // Tambahkan domain ngrok ke allowedDevOrigins
  allowedDevOrigins: [
    'sona-semianimated-horridly.ngrok-free.dev'
  ],
}

export default nextConfig