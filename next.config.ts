import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static app sites live in public/apps/<name> and are served at /apps/<name>,
  // without a trailing slash, so their asset paths are absolute (/apps/<name>/...).
  async rewrites() {
    return [{ source: "/apps/:app", destination: "/apps/:app/index.html" }];
  },
};

export default nextConfig;
