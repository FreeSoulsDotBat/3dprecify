import { fileURLToPath, URL } from "node:url";

import { defineConfig } from "vitest/config";

// Unit tests live in src/**.test.ts(x); Playwright e2e specs (tests/e2e/**.spec.ts) are NOT vitest.
// The `@` alias mirrors vite.config.ts so unit tests resolve the same module paths as the app.
export default defineConfig({
    resolve: {
        alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    },
    test: {
        include: ["src/**/*.test.{ts,tsx}"],
        passWithNoTests: true,
        environment: "node",
        // @doc ADR-0042 §7 — a ÚNICA declaração do tempo-limite (a da raiz era morta, medido). Teto de 20 s medido em 2026-08-31.
        testTimeout: 20_000,
    },
});
