import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [{ source: "/platform", destination: "/developers", permanent: true }];
  },
};
export default nextConfig;
