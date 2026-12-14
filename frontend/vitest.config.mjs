import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react({ include: /\.(js|jsx)$/ })],
  // Next.js lets .js files contain JSX; tell the transformer the same.
  oxc: { include: /\.(js|jsx)$/, exclude: [], jsx: { runtime: "automatic" }, lang: "jsx" },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./vitest.setup.js"],
    env: { NEXT_PUBLIC_BASE_PATH: "/Portfolio" }, // same value next.config.mjs sets
  },
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
});
