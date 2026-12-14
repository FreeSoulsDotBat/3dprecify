// @doc ADR-0042 §9 — repassa ao graphify ou, sem ele, nomeia a ferramenta e aponta o documento.
import { spawnSync } from "node:child_process";

const resultado = spawnSync("graphify", process.argv.slice(2), { stdio: "inherit" });

if (resultado.error?.code === "ENOENT") {
    console.error(
        '[graph] O graphify não está instalado. A instrução de instalação está em docs/environments.md, seção "Ferramentas locais".',
    );
    process.exit(1);
}

process.exit(resultado.status ?? 1);
