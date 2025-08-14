import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactStrictMode: true,
  // Add all logo domains you use here
  images: {
    domains: [
      "wsrv.nl",
      "raw.githubusercontent.com",
      "maticnetwork.github.io",
      "trustwallet-assets.com",
      "assets.coingecko.com"
    ],
    // Optionally allow SVG (non-default for Next.js 13+; set to 'allow' if needed)
    // dangerouslyAllowSVG: true,
  },
};

export default nextConfig;
