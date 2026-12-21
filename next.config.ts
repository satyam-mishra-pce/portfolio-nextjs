import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static app sites live in public/apps/<name> and are served at /apps/<name>,
  // without a trailing slash, so their asset paths are absolute (/apps/<name>/...).
  async rewrites() {
    // Extra pages are <name>.html next to index.html, served at /apps/<app>/<name>. Real files (main.js, ...) win,
    // because these rewrites run after the public folder is checked.
    return [
      { source: "/apps/:app", destination: "/apps/:app/index.html" },
      { source: "/apps/:app/:page", destination: "/apps/:app/:page.html" },
    ];
  },
};

export default nextConfig;
