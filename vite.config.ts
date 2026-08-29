import preact from "@preact/preset-vite";
import { unplugin as stylex } from "@stylexjs/unplugin";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  base: process.env.VITE_BASE_PATH ?? "/",
  plugins: [stylex.vite({ useCSSLayers: true }), preact()],
});
