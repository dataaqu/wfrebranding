import type { NextConfig } from "next";
const config: NextConfig = {
  turbopack: { root: process.cwd() },
  devIndicators: false, // the dev badge sat exactly on the site dock button (bottom left); errors still show
  // hidden from search engines until launch: set SITE_LIVE=1 (at build time) when the real domain points here
  async headers() {
    return process.env.SITE_LIVE === "1" ? [] : [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
};
export default config;
