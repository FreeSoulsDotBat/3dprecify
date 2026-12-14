// @doc ADR-0042 §1 — conferência do Docker no começo do gate: recusa em segundos, nomeando a causa.
import { spawnSync } from "node:child_process";

const PADRAO_MS = 10_000;
const argumento = process.argv.find((a) => a.startsWith("--timeout-ms="));
const timeoutMs = argumento ? Number(argumento.slice("--timeout-ms=".length)) : PADRAO_MS;

const inicio = Date.now();
const sonda = spawnSync("docker", ["ps", "--quiet"], {
    timeout: timeoutMs,
    stdio: ["ignore", "ignore", "ignore"],
});
const segundos = (Date.now() - inicio) / 1000;

if (sonda.error?.code === "ENOENT") {
    console.error(
        [
            "[gate] O comando `docker` não foi encontrado neste computador. O gate parou aqui, antes de qualquer outro passo.",
            "O gate exige o Docker para provar os testes de banco do servidor.",
            'Como instalar: docs/environments.md, seção "Ferramentas locais".',
        ].join("\n"),
    );
    process.exit(3);
}

if (sonda.error?.code === "ETIMEDOUT") {
    console.error(
        [
            `[gate] O Docker não respondeu em ${Math.round(timeoutMs / 1000)} s: ele parece TRAVADO (aceita a conexão, mas não atende).`,
            "O gate parou aqui, antes de qualquer outro passo.",
            "",
            "Como resolver: reinicie o Docker Desktop e rode o comando de novo.",
            'Passo a passo (inclusive quando fechar a janela não basta): docs/environments.md, seção "Ferramentas locais".',
        ].join("\n"),
    );
    process.exit(2);
}

if (sonda.status !== 0) {
    console.error(
        [
            "[gate] O Docker não está respondendo. O gate parou aqui, antes de qualquer outro passo.",
            "",
            "Por que o gate exige o Docker: os testes de banco do servidor rodam num Postgres de verdade, dentro do",
            "Docker. Sem ele, os testes de banco do servidor — a maior parte da suíte — ficariam sem prova.",
            "",
            "Como resolver: abra o Docker Desktop (o disco externo onde ele mora precisa estar ligado), espere cerca",
            "de um minuto até ele ficar pronto e rode o comando de novo.",
            'Passo a passo: docs/environments.md, seção "Ferramentas locais".',
        ].join("\n"),
    );
    process.exit(1);
}

console.log(`[gate] Docker respondeu em ${segundos.toFixed(1)} s.`);
