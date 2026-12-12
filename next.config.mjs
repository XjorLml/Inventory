// next.config.mjs
import withPWA from "@ducanh2912/next-pwa";

const pwaConfig = withPWA({
  dest: "public",
  register: true,
  skipWaiting: true,
  disable: true,
});

const nextConfig = {
  // Put metadata in <head> for every visitor. Next 15 otherwise streams it
  // into <body> after the loading skeleton, where browsers ignore the
  // manifest link and app icons, so Pantry can't be installed as an app.
  // Our metadata is static, so this doesn't slow pages down.
  htmlLimitedBots: /.*/,
  experimental: {
    reactCompiler: false,
  },
};

export default pwaConfig(nextConfig);
