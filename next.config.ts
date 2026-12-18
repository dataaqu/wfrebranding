import type { NextConfig } from "next";
const config: NextConfig = {
  turbopack: { root: process.cwd() },
  devIndicators: false, // the dev badge sat exactly on the site dock button (bottom left); errors still show
};
export default config;
