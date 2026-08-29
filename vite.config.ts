import preact from "@preact/preset-vite";
import { unplugin as stylex } from "@stylexjs/unplugin";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [stylex.vite({ useCSSLayers: true }), preact()],
});
