import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    // Keep visited pages in the client router cache briefly so returning to a
    // tab is instant; server actions still revalidate affected paths.
    staleTimes: {
      dynamic: 30,
    },
    // Upgrade hovered prefetches to the full route payload instead of only the
    // loading boundary, so clicks land on ready content.
    dynamicOnHover: true,
  },
  // Allow the dev server to serve assets when tunneled (ngrok, Cloudflare, etc.).
  allowedDevOrigins: [
    "*.ngrok-free.app",
    "*.ngrok-free.dev",
    "*.ngrok.io",
    "*.trycloudflare.com",
  ],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;
