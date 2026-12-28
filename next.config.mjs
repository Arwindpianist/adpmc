/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ["@neondatabase/serverless", "bcryptjs"],
  async rewrites() {
    return [
      {
        source: "/updates/:slug.md",
        destination: "/markdown/updates/:slug",
      },
      {
        // Next.js suffixes metadata routes that live inside the (site) route group.
        source: "/updates/:slug/opengraph-image",
        destination: "/updates/:slug/opengraph-image-s7pzs1",
      },
    ]
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'sunrise-2025.com' },
      { protocol: 'https', hostname: 'gridhealth.arwindpianist.store' },
      { protocol: 'https', hostname: 'askitchen.arwindpianist.store' },
      { protocol: 'https', hostname: 'pogopass.arwindpianist.store' },
      { protocol: 'https', hostname: 'www.kmtcs.com.my' },
      { protocol: 'https', hostname: 'typescripttutor.arwindpianist.store' },
      { protocol: 'https', hostname: 'arwindpianist.com' },
      { protocol: 'https', hostname: 'www.arwindpianist.com' },
      { protocol: 'https', hostname: 'arwindpianist.store' },
      { protocol: 'https', hostname: 'www.arwindpianist.store' },
    ],
  },
};

export default nextConfig;
