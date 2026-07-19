import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.test.{ts,tsx}", "tests/**/*.spec.{ts,tsx}"],
    exclude: ["node_modules", "e2e"],
    css: true,
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html", "lcov", "json-summary"],
      reportsDirectory: "./coverage",
      include: [
        "lib/services/**",
        "domains/**/*.store.ts",
        "domains/**/*.selectors.ts",
        "domains/**/*.actions.ts",
        "domains/**/*.schema.ts",
        "lib/supabase/**",
        "lib/services/hooks/**",
        "app/auth/**",
      ],
      exclude: [
        "**/*.types.ts",
        "**/index.ts",
        "**/ui/**",
        "**/*.d.ts",
        "node_modules",
        "tests",
      ],
      thresholds: {
        lines: 90,
        functions: 90,
        branches: 90,
        statements: 90,
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
    },
  },
});
