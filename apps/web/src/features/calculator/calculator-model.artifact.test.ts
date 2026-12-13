import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { feeCatalogSchema } from "@/shared/fee-catalog";

import { type CalcFormValues, type ChannelSlotForm, defaultChannelSlot } from "./calculator-schema";
import { type CatalogContext, computeFromForm } from "./calculator-model";

// O bloco T046 de `calculator-model.test.ts`, que LÊ o artefato servido, movido verbatim (020, P-2).
// O vetor `canonical` abaixo é cópia do de lá: o T046 o espalha, e o pin depende dele.

/** The SC-001 canonical vector as pt-BR form strings. labor/admin (US4) and the marketplace
 *  fees (US5) start at 0 so this vector still maps onto the documented MVP breakdown + prices. */
const canonical: CalcFormValues = {
    costPerRoll: "100,00",
    rollWeightKg: "1",
    printGrams: "100",
    printTimeHours: "5",
    avgPowerKw: "0,10",
    tariffPerKwh: "1,00",
    machineValue: "4000,00",
    machineLifetimeHours: "2000",
    maintenanceReservePerHour: "0",
    failurePct: "10",
    finishTimeHours: "0,5",
    finishRatePerHour: "10,00",
    laborHours: "0",
    laborRatePerHour: "0",
    markupVarejoPct: "50",
    markupAtacadoPct: "30",
    channels: [],
    includeMarketplace: true,
    otherCosts: [],
};

// 016/US12 (T046, FR-919) — the byte-identical proof: for every combination the calculator supports
// TODAY (3 marketplaces × today's determinants), `channelFieldPlan` (T045/T051) + the derived-render
// path (T052) must not move a single digit. The SERVED catalog (not the seed) is used because it is
// the one carrying real Amazon/Shopee data — the same fixture `calculator.spec.ts`'s e2e suite pins
// against. Numbers below were produced by RUNNING this exact test, not guessed (RA5/FR-919).
describe("016/US12 (T046) — byte-identical fixture: today's 3 marketplaces × determinants", () => {
    const servedCatalog: unknown = JSON.parse(
        readFileSync(
            fileURLToPath(new URL("../../../../../backend/app/data/catalog.json", import.meta.url)),
            "utf-8",
        ),
    );
    const catalog = feeCatalogSchema.parse(servedCatalog);
    const ctx: CatalogContext = { catalog, source: "catalog", now: Date.parse("2026-08-06") };

    const mercadoLivreManual: ChannelSlotForm = {
        ...defaultChannelSlot("MERCADO_LIVRE"),
        modality: "CLASSICO",
        commissionPct: "12",
        fixedFee: "6",
    };
    const amazonProfissionalCatchAll: ChannelSlotForm = {
        ...defaultChannelSlot("AMAZON"),
        modality: "PROFISSIONAL",
    };
    const amazonIndividualCatchAll: ChannelSlotForm = {
        ...defaultChannelSlot("AMAZON"),
        modality: "INDIVIDUAL",
    };
    const amazonCategoria: ChannelSlotForm = {
        ...defaultChannelSlot("AMAZON"),
        modality: "PROFISSIONAL",
        category: "roupas-e-acessorios",
    };
    const shopeeCatalogPrefill: ChannelSlotForm = {
        ...defaultChannelSlot("SHOPEE"),
        modality: "",
    };

    it("pins the exact anúncio/líquido for every supported combination", () => {
        const r = computeFromForm(
            {
                ...canonical,
                channels: [
                    mercadoLivreManual,
                    amazonProfissionalCatchAll,
                    amazonIndividualCatchAll,
                    amazonCategoria,
                    shopeeCatalogPrefill,
                ],
            },
            ctx,
        );
        expect(r.ok).toBe(true);
        const pin = r.channels.map((ch) => ({
            seal: ch.seal.kind,
            anuncioVarejo: ch.result?.precoAnuncioVarejo ?? null,
            liquidoVarejo: ch.result?.recebidoLiquidoVarejo ?? null,
        }));
        // Pinned by RUNNING this exact fixture against the SERVED catalog (not guessed). ML has no
        // reference (empty entries today) → a typed value stands on its own (seal "none", not
        // "adjusted" — there is nothing to have adjusted AWAY from).
        expect(pin).toEqual([
            { seal: "none", anuncioVarejo: 53.78, liquidoVarejo: 41.33 }, // ML manual (12% + R$6)
            { seal: "catchAll", anuncioVarejo: 48.62, liquidoVarejo: 41.33 }, // Amazon PROFISSIONAL catch-all
            // 016/US14 (FR-921) — era 48,62, IDÊNTICO ao Profissional, e essa igualdade era o defeito:
            // o plano Individual cobra R$ 2,00 por item que o app não cobrava. (41,33 + 2,00) / 0,85 =
            // 50,98. O preço SOBE, e subir é a consequência aceita (US14-AC3). O Profissional acima fica
            // parado, e é ELE que prova que o fixo é do plano e não da tabela de comissão.
            { seal: "catchAll", anuncioVarejo: 50.98, liquidoVarejo: 41.33 }, // Amazon INDIVIDUAL catch-all
            { seal: "reference", anuncioVarejo: 48.06, liquidoVarejo: 41.33 }, // Amazon + categoria
            // hotfix 016/A2 (2026-08-07) — o líquido era 21,33 = 41,33 − R$ 20,00 de "voucher
            // co-financiado". A fonte atribui o subsídio à SHOPEE (art. 26839/23431), não ao vendedor, e
            // o catálogo passou a `freight: {kind:"NONE"}`. O ANÚNCIO não se move (o frete nunca foi
            // gross-upado): o que volta é a margem que nunca deveria ter saído. Re-baseline RODADO.
            { seal: "reference", anuncioVarejo: 57.29, liquidoVarejo: 41.33 }, // Shopee catalog pre-fill
        ]);
    });
});
