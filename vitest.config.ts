import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    globals: true,
    environment: "node",
    // Each test file runs in its own isolated worker to prevent shared state
    pool: "forks",
    testTimeout: 15000,
  },
});
