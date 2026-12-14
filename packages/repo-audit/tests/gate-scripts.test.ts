import { spawn } from "node:child_process";
import { createServer, type Server } from "node:net";
import { copyFileSync, existsSync, mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { ROOT } from "./scan.ts";

// @doc ADR-0042 §9 — caixa-preta dos scripts do gate: o teste EXECUTA o ponto de entrada de verdade.

interface Resultado {
    status: number | null;
    saida: string;
}

function rodar(
    script: string,
    args: string[],
    env: Record<string, string | undefined> = {},
): Promise<Resultado> {
    const base: Record<string, string | undefined> = { ...process.env };
    for (const chave of Object.keys(env)) {
        // No Windows `Path` e `PATH` são a mesma variável: apaga as duas grafias antes de pôr a nova.
        for (const existente of Object.keys(base)) {
            if (existente.toLowerCase() === chave.toLowerCase()) delete base[existente];
        }
    }
    return new Promise((resolve) => {
        const filho = spawn(process.execPath, [join(ROOT, "scripts", script), ...args], {
            cwd: ROOT,
            env: { ...base, ...env },
        });
        let saida = "";
        filho.stdout.on("data", (d: Buffer) => (saida += d.toString("utf8")));
        filho.stderr.on("data", (d: Buffer) => (saida += d.toString("utf8")));
        filho.on("close", (status) => resolve({ status, saida }));
    });
}

const PROIBIDAS = /cobertura|coverage|pular|--no-verify/i;
const temporarios: string[] = [];
afterAll(() => {
    for (const dir of temporarios) rmSync(dir, { recursive: true, force: true });
});

describe("scripts/check-docker.mjs", () => {
    it("o script existe", () => {
        expect(existsSync(join(ROOT, "scripts", "check-docker.mjs"))).toBe(true);
    });

    it("Docker parado: sai 1 e a mensagem nomeia o Docker", async () => {
        const r = await rodar("check-docker.mjs", [], { DOCKER_HOST: "tcp://127.0.0.1:1" });
        expect(r.status).toBe(1);
        expect(r.saida).toContain("Docker");
        expect(r.saida).toContain("docs/environments.md");
    });

    it("Docker travado (aceita e nunca responde): sai 2 com 'não respondeu'", async () => {
        const servidor: Server = createServer(() => {
            /* aceita a conexão e nunca responde */
        });
        await new Promise<void>((ok) => servidor.listen(0, "127.0.0.1", ok));
        const porta = (servidor.address() as { port: number }).port;
        try {
            const r = await rodar("check-docker.mjs", ["--timeout-ms=1000"], {
                DOCKER_HOST: `tcp://127.0.0.1:${porta}`,
            });
            expect(r.status).toBe(2);
            expect(r.saida).toContain("não respondeu");
            expect(r.saida).toContain("Docker");
        } finally {
            servidor.close();
        }
    }, 20_000);

    it("Docker ausente (PATH sem `docker`): sai 3", async () => {
        const vazio = mkdtempSync(join(tmpdir(), "sem-docker-"));
        temporarios.push(vazio);
        const r = await rodar("check-docker.mjs", [], { PATH: vazio });
        expect(r.status).toBe(3);
        expect(r.saida).toContain("docker");
    });

    it("nenhuma mensagem de falha sugere pular nem cita cobertura (ausência, não só presença)", async () => {
        const vazio = mkdtempSync(join(tmpdir(), "sem-docker-"));
        temporarios.push(vazio);
        const parado = await rodar("check-docker.mjs", [], { DOCKER_HOST: "tcp://127.0.0.1:1" });
        const ausente = await rodar("check-docker.mjs", [], { PATH: vazio });
        for (const r of [parado, ausente]) {
            expect(r.status).not.toBe(0);
            expect(r.saida).not.toMatch(PROIBIDAS);
        }
    });

    it("nenhuma mensagem cita porcentagem que envelhece (P-1)", async () => {
        const parado = await rodar("check-docker.mjs", [], { DOCKER_HOST: "tcp://127.0.0.1:1" });
        expect(parado.saida).not.toMatch(/\d\s*%/);
    });
});

describe("scripts/ci-verdict.mjs", () => {
    const ok = { result: "success", outputs: {} };
    const com = (resultado: string): string =>
        JSON.stringify({ gate: ok, e2e: { result: resultado, outputs: {} } });

    it("todos success: sai 0", async () => {
        const r = await rodar("ci-verdict.mjs", [], { NEEDS_JSON: com("success") });
        expect(r.status).toBe(0);
        expect(r.saida).toContain("verde");
    });

    it.each(["failure", "cancelled", "skipped"])(
        "%s reprova: sai 1 e nomeia o job e o resultado",
        async (resultado) => {
            const r = await rodar("ci-verdict.mjs", [], { NEEDS_JSON: com(resultado) });
            expect(r.status).toBe(1);
            expect(r.saida).toContain(`e2e (${resultado})`);
        },
    );

    it("lista vazia reprova: um resumo sem nada para resumir não prova nada", async () => {
        const r = await rodar("ci-verdict.mjs", [], { NEEDS_JSON: "{}" });
        expect(r.status).toBe(1);
        expect(r.saida).toContain("nenhuma verificação recebida");
    });

    it("JSON inválido ou ausente reprova", async () => {
        const invalido = await rodar("ci-verdict.mjs", [], { NEEDS_JSON: "não é json" });
        expect(invalido.status).toBe(1);
        expect(invalido.saida).toContain("NEEDS_JSON ausente ou inválido");
        const ausente = await rodar("ci-verdict.mjs", [], { NEEDS_JSON: undefined });
        expect(ausente.status).toBe(1);
    });
});

describe("scripts/graphify.mjs", () => {
    it("sem o graphify: sai 1, nomeia a ferramenta e aponta o documento", async () => {
        const vazio = mkdtempSync(join(tmpdir(), "sem-graphify-"));
        temporarios.push(vazio);
        const r = await rodar("graphify.mjs", ["query", "x"], { PATH: vazio });
        expect(r.status).toBe(1);
        expect(r.saida).toContain("graphify");
        expect(r.saida).toContain("docs/environments.md");
        // o comando de instalação vive só no documento
        expect(r.saida).not.toContain("uv tool install");
    });

    it("com o graphify: repassa os argumentos e o código de saída", async () => {
        const dir = mkdtempSync(join(tmpdir(), "com-graphify-"));
        temporarios.push(dir);
        const falso = join(dir, process.platform === "win32" ? "graphify.exe" : "graphify");
        // Um `graphify` de mentira: o próprio node, que executa `-e` e devolve o código pedido.
        if (process.platform === "win32") copyFileSync(process.execPath, falso);
        else symlinkSync(process.execPath, falso);
        const r = await rodar(
            "graphify.mjs",
            ["-e", "console.log('recebi', process.argv.length); process.exit(7)"],
            {
                PATH: dir,
            },
        );
        expect(r.status).toBe(7);
        expect(r.saida).toContain("recebi");
    }, 30_000);
});
