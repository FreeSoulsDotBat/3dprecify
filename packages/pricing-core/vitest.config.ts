import { defineConfig } from "vitest/config";

import { TEMPO_LIMITE_TESTE_MS } from "../../vitest.shared";

// Local config so `vitest run` inside this package doesn't inherit the root `projects` config.
export default defineConfig({
    test: { include: ["tests/**/*.test.ts"], testTimeout: TEMPO_LIMITE_TESTE_MS },
});
