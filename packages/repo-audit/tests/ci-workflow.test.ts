import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import { ROOT } from "./scan.ts";

// @doc ADR-0042 §3/§4 — o ci.yml é lido por ESTRUTURA: gatilho de PR, completude e regra do `ci-pass`.

type Mapa = Record<string, unknown>;

const OFICIAIS = ["develop", "main", "release"];
const CI = join(ROOT, ".github/workflows/ci.yml");
const COMPOSTA = join(ROOT, ".github/actions/preparar-ambiente/action.yml");
const PREPARACAO = [
    "actions/setup-node",
    "astral-sh/setup-uv",
    "pnpm/action-setup",
    "actions/setup-java",
];

function carregar(): Mapa {
    return parse(readFileSync(CI, "utf8")) as Mapa;
}

function carregarComposta(): Mapa {
    return parse(readFileSync(COMPOSTA, "utf8")) as Mapa;
}

const mapa = (v: unknown): Mapa => (typeof v === "object" && v !== null ? (v as Mapa) : {});
const lista = (v: unknown): string[] => (Array.isArray(v) ? v.map(String) : []);

/** Devolve as violações dos invariantes W1–W7 (contracts §4); lista vazia = o workflow está certo. */
function invariantes(doc: Mapa, composta: Mapa = carregarComposta()): string[] {
    const falhas: string[] = [];
    const on = mapa(doc.on);

    // W1 — o gatilho de PR existe e não é estreitado.
    if (!("pull_request" in on)) {
        falhas.push("W1: o gatilho `pull_request` sumiu");
    } else {
        const pr = mapa(on.pull_request);
        for (const chave of ["branches-ignore", "paths", "paths-ignore", "types"]) {
            if (chave in pr) falhas.push(`W1: \`pull_request.${chave}\` estreita o gatilho`);
        }
        if ("branches" in pr) {
            const faltam = OFICIAIS.filter((b) => !lista(pr.branches).includes(b));
            if (faltam.length > 0) {
                falhas.push(`W1: \`pull_request.branches\` sem ${faltam.join(", ")}`);
            }
        }
    }

    // W2 — o push é exatamente os três branches oficiais, sem tags.
    const push = mapa(on.push);
    const branches = lista(push.branches);
    const igual =
        branches.length === OFICIAIS.length && OFICIAIS.every((b) => branches.includes(b));
    if (!igual) falhas.push(`W2: push.branches = [${branches.join(", ")}], esperado os 3 oficiais`);
    for (const chave of ["tags", "tags-ignore"]) {
        if (chave in push) falhas.push(`W2: \`push.${chave}\` não pode existir`);
    }

    const jobs = mapa(doc.jobs);
    const resumo = mapa(jobs["ci-pass"]);

    // W3 — o `needs` do `ci-pass` cobre TODOS os outros jobs, nem mais nem menos.
    const outros = Object.keys(jobs)
        .filter((j) => j !== "ci-pass")
        .sort();
    const needs = lista(resumo.needs).sort();
    if (JSON.stringify(outros) !== JSON.stringify(needs)) {
        const fora = outros.filter((j) => !needs.includes(j));
        const sobra = needs.filter((j) => !outros.includes(j));
        falhas.push(
            `W3: needs do ci-pass diverge dos jobs (fora do needs: [${fora.join(", ")}]; ` +
                `needs sem job: [${sobra.join(", ")}])`,
        );
    }

    // W4 — o resumo roda sempre (com `!cancelled()` ele sairia PULADO numa execução cancelada).
    if (resumo.if !== "always()") falhas.push(`W4: ci-pass.if = ${String(resumo.if)}`);

    // W5 — o passo final roda o script com o JSON dos `needs` em `env`.
    const passos = Array.isArray(resumo.steps) ? resumo.steps.map(mapa) : [];
    const ultimo = passos.at(-1) ?? {};
    if (!String(ultimo.run ?? "").includes("node scripts/ci-verdict.mjs")) {
        falhas.push("W5: o último passo do ci-pass não roda `node scripts/ci-verdict.mjs`");
    }
    if (mapa(ultimo.env).NEEDS_JSON !== "${{ toJSON(needs) }}") {
        falhas.push("W5: `env.NEEDS_JSON` não é `${{ toJSON(needs) }}`");
    }

    // W6 — nenhuma versão digitada e nenhuma ação de preparação fora da composta (SC-007).
    for (const [id, job] of Object.entries(jobs)) {
        const passosDoJob = Array.isArray(mapa(job).steps) ? (mapa(job).steps as unknown[]) : [];
        for (const passo of passosDoJob.map(mapa)) {
            const usa = String(passo.uses ?? "");
            const com = mapa(passo.with);
            if (PREPARACAO.some((a) => usa.startsWith(`${a}@`))) {
                falhas.push(`W6: o job ${id} usa ${usa.split("@")[0]} fora da composta`);
            }
            for (const chave of ["node-version", "python-version"]) {
                if (chave in com) falhas.push(`W6: o job ${id} digita \`${chave}\``);
            }
        }
    }

    // W7 — a composta lê o Node do .nvmrc e deixa o Python por conta do requires-python.
    const passosComposta = (
        Array.isArray(mapa(composta.runs).steps) ? (mapa(composta.runs).steps as unknown[]) : []
    ).map(mapa);
    const leNvmrc = passosComposta.some((p) => mapa(p.with)["node-version-file"] === ".nvmrc");
    if (!leNvmrc) falhas.push("W7: a composta não usa `node-version-file: .nvmrc`");
    if (passosComposta.some((p) => "python-version" in mapa(p.with))) {
        falhas.push(
            "W7: a composta declara `python-version` (passaria por cima do requires-python)",
        );
    }

    return falhas;
}

describe(".github/workflows/ci.yml", () => {
    it("cumpre os invariantes W1–W7", () => {
        expect(invariantes(carregar())).toEqual([]);
    });

    // Não-vacuidade: cada invariante reprova a mutação que ele existe para pegar.
    const mutar = (f: (doc: Mapa) => void): string[] => {
        const doc = carregar();
        f(doc);
        return invariantes(doc);
    };

    it("W1: reprova sem `pull_request`, com `branches` sem os oficiais, `paths` ou `types`", () => {
        expect(mutar((d) => delete mapa(d.on).pull_request).join()).toContain("W1");
        expect(
            mutar((d) => (mapa(d.on).pull_request = { branches: ["develop"] })).join(),
        ).toContain("W1");
        expect(mutar((d) => (mapa(d.on).pull_request = { paths: ["x/**"] })).join()).toContain(
            "W1",
        );
        expect(mutar((d) => (mapa(d.on).pull_request = { types: ["opened"] })).join()).toContain(
            "W1",
        );
    });

    it("W2: reprova branch de trabalho e tags no push", () => {
        expect(
            mutar((d) => (mapa(mapa(d.on).push).branches as string[]).push("021-*")).join(),
        ).toContain("W2");
        expect(mutar((d) => (mapa(mapa(d.on).push).tags = ["v*"])).join()).toContain("W2");
    });

    it("W3: reprova um job fora do `needs` do ci-pass", () => {
        expect(
            mutar((d) => (mapa(d.jobs).extra = { "runs-on": "ubuntu-latest" })).join(),
        ).toContain("W3");
    });

    it("W4: reprova `if` diferente de always()", () => {
        expect(mutar((d) => (mapa(mapa(d.jobs)["ci-pass"]).if = "!cancelled()")).join()).toContain(
            "W4",
        );
    });

    it("W5: reprova o passo final sem o script ou sem o NEEDS_JSON", () => {
        const passoFinal = (d: Mapa): Mapa => {
            const passos = mapa(mapa(d.jobs)["ci-pass"]).steps as Mapa[];
            return passos[passos.length - 1] as Mapa;
        };
        expect(mutar((d) => (passoFinal(d).run = "echo ok")).join()).toContain("W5");
        expect(mutar((d) => delete mapa(passoFinal(d).env).NEEDS_JSON).join()).toContain("W5");
    });

    it("W6: reprova versão digitada e ação de preparação fora da composta", () => {
        const passosDe = (d: Mapa, job: string): Mapa[] => mapa(mapa(d.jobs)[job]).steps as Mapa[];
        expect(
            mutar((d) => passosDe(d, "gate").push({ with: { "node-version": 24 } })).join(),
        ).toContain("W6");
        expect(
            mutar((d) => passosDe(d, "gate").push({ with: { "python-version": "3.12" } })).join(),
        ).toContain("W6");
        expect(
            mutar((d) => passosDe(d, "build").push({ uses: "actions/setup-node@abc" })).join(),
        ).toContain("W6");
    });

    it("W7: reprova a composta sem .nvmrc ou com python-version", () => {
        const falhasCom = (f: (c: Mapa) => void): string => {
            const composta = carregarComposta();
            f(composta);
            return invariantes(carregar(), composta).join();
        };
        const passos = (c: Mapa): Mapa[] => mapa(c.runs).steps as Mapa[];
        expect(
            falhasCom((c) => passos(c).forEach((p) => delete mapa(p.with)["node-version-file"])),
        ).toContain("W7");
        expect(falhasCom((c) => passos(c).push({ with: { "python-version": "3.12" } }))).toContain(
            "W7",
        );
    });
});
