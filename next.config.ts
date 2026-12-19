import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Vercel's free image optimization quota (5,000/month) is exhausted every month.
    // Serve the original files from public/ (98% WebP, <500 KB each) via the CDN
    // instead of generating /_next/image variants. next/image lazy loading and
    // width/height reservation still apply.
    unoptimized: true,
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.zarivelle.com" }],
        destination: "https://zarivelle.com/:path*",
        permanent: true,
      },
      { source: "/collections", destination: "/products", permanent: true },
      { source: "/es/collections/moissanite-wholesale", destination: "/es/products", permanent: true },
      { source: "/ar/collections/moissanite-wholesale", destination: "/ar/products", permanent: true },
      { source: "/es/collections", destination: "/es/products", permanent: true },
      { source: "/ar/collections", destination: "/ar/products", permanent: true },
    ];
  },
};

export default nextConfig;
