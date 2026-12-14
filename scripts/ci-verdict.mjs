// @doc ADR-0042 §3 — o resumo do CI só fica verde se TODA verificação terminou com `success`.
const bruto = process.env.NEEDS_JSON;

let needs;
try {
    needs = JSON.parse(bruto ?? "");
    if (typeof needs !== "object" || needs === null || Array.isArray(needs)) throw new Error();
} catch {
    console.error("CI pass: VERMELHO — NEEDS_JSON ausente ou inválido.");
    process.exit(1);
}

const jobs = Object.entries(needs);
if (jobs.length === 0) {
    console.error("CI pass: VERMELHO — nenhuma verificação recebida.");
    process.exit(1);
}

for (const [job, dados] of jobs) console.log(`  ${job}: ${dados?.result}`);

const ruins = jobs.filter(([, dados]) => dados?.result !== "success");
if (ruins.length > 0) {
    const lista = ruins.map(([job, dados]) => `${job} (${dados?.result})`).join(", ");
    console.error(
        `CI pass: VERMELHO — ${ruins.length} de ${jobs.length} não terminaram com sucesso: ${lista}`,
    );
    process.exit(1);
}

console.log(`CI pass: verde — as ${jobs.length} verificações terminaram com sucesso.`);
