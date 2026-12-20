/// <reference types="vitest/config" />
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Relative base: the build works from any folder or static host (e.g. behind Home Assistant ingress).
const RELATIVE_BASE = "./";

export default defineConfig({
  base: RELATIVE_BASE,
  plugins: [react()],
  worker: { format: "es" },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
