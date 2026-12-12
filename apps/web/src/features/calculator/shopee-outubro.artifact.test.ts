import { readFileSync } from "node:fs";

import { bandContaining, bandFixedFee, Decimal, grossUp, toMoney } from "@3dprecify/pricing-core";
import { describe, expect, it } from "vitest";

import { FEE_CATALOG_SEED, type FeeCatalog, parseFeeCatalog } from "@/shared/fee-catalog";

import {
    type CalcFormValues,
    type ChannelSlotForm,
    defaultCalcValues,
    defaultChannelSlot,
} from "./calculator-schema";
import { type CatalogContext, computeFromForm } from "./calculator-model";
import { entryToChannelFees, resolveSlot } from "./fee-prefill";

// 020 (FT-13) — a tabela Shopee de 01/10/2026 (FONTE-002), provada sobre o artefato SERVIDO e sobre
// a SEMENTE offline. Valores esperados: specs/020-shopee-outubro/quickstart.md §4 — calculados à
// mão e pinados RODANDO este arquivo.

const servido = parseFeeCatalog(
    JSON.parse(
        readFileSync(
            new URL("../../../../../backend/app/data/catalog.json", import.meta.url),
            "utf8",
        ),
    ),
);
const semente = parseFeeCatalog(FEE_CATALOG_SEED);

type Perfil = "CNPJ" | "CPF_MENOS_450" | "CPF_MAIS_450";

/** O mesmo seam da tela: as duas perguntas do slot → a entrada resolvida → as taxas do motor. */
function feesDoPerfil(cat: FeeCatalog, perfil: Perfil) {
    const [sellerType, highVolume] =
        perfil === "CNPJ"
            ? ["CNPJ", ""]
            : perfil === "CPF_MENOS_450"
              ? ["CPF", "NAO"]
              : ["CPF", "SIM"];
    const entry = resolveSlot(cat, "SHOPEE", "", undefined, sellerType, highVolume).entry;
    if (!entry) throw new Error(`perfil ${perfil} não resolveu entrada Shopee`);
    return entryToChannelFees(entry);
}

/** Taxa da Shopee NO PREÇO: comissão da banda + o fixo da banda (regra ou constante). */
function taxaNoPreco(cat: FeeCatalog, perfil: Perfil, preco: number): number | null {
    const banda = bandContaining(feesDoPerfil(cat, perfil).priceBands ?? [], preco);
    if (!banda) return null;
    return toMoney(
        new Decimal(preco)
            .times(banda.commissionPct)
            .dividedBy(100)
            .plus(bandFixedFee(banda, preco)),
    );
}

const catalogos = [
    ["servido", servido],
    ["semente", semente],
] as const;

describe.each(catalogos)("020 — a taxa Shopee de outubro no preço (%s)", (_nome, cat) => {
    it.each([
        ["CNPJ", 50, 14.5],
        ["CNPJ", 8.5, 5.95],
        ["CNPJ", 9, 6.3],
        ["CNPJ", 7, 4.9],
        ["CNPJ", 80, 27.2],
        ["CNPJ", 150, 41],
        ["CNPJ", 600, 110],
        ["CPF_MAIS_450", 50, 17.5],
        ["CPF_MENOS_450", 50, 14.5],
        ["CPF_MENOS_450", 8.5, 5.95],
    ] as const)("%s a R$ %s paga R$ %s de taxa", (perfil, preco, taxa) => {
        expect(taxaNoPreco(cat, perfil, preco)).toBe(taxa);
    });

    it("CPF com mais de 450 pedidos a R$ 11,00 fica SEM referência (regressiva sem fórmula, I9)", () => {
        expect(taxaNoPreco(cat, "CPF_MAIS_450", 11)).toBeNull();
    });

    it("CPF com menos de 450 pedidos resolve a MESMA tabela do CNPJ, inclusive a metade abaixo de R$ 9", () => {
        expect(feesDoPerfil(cat, "CPF_MENOS_450")).toEqual(feesDoPerfil(cat, "CNPJ"));
    });

    it.each([
        ["CNPJ", 35.5, 50],
        ["CNPJ", 2.55, 8.5],
        ["CNPJ", 2.7, 9],
        ["CNPJ", 2.1, 7],
        ["CNPJ", 109, 150],
        ["CNPJ", 490, 600],
        ["CPF_MAIS_450", 32.5, 50],
    ] as const)(
        "ida e volta pelo motor: %s, base R$ %s anuncia em R$ %s",
        (perfil, base, anuncio) => {
            const r = grossUp(base, feesDoPerfil(cat, perfil));
            expect(r.anuncio).toBe(anuncio);
            expect(r.liquido).toBe(base);
        },
    );

    it("R$ 80 fica só como taxa-no-preço: a base 52,80 anuncia em 71,63, mais barato que 80 (o vale antigo)", () => {
        expect(grossUp(52.8, feesDoPerfil(cat, "CNPJ")).anuncio).toBe(71.63);
    });
});

describe.each(catalogos)("020 — sem degrau em R$ 9 (%s)", (_nome, cat) => {
    const fees = feesDoPerfil(cat, "CNPJ");
    const bandas = fees.priceBands ?? [];

    it("R$ 8,99 cai na banda da metade do preço e R$ 9,00 na de R$ 4,50", () => {
        expect(bandContaining(bandas, 8.99)).toMatchObject({ minPrice: 0, maxPrice: 9 });
        expect(bandContaining(bandas, 9)).toMatchObject({
            minPrice: 9,
            maxPrice: 80,
            fixedFee: 4.5,
        });
    });

    it("o fixo e o líquido em 8,99 e em 9,00 diferem no máximo R$ 0,01", () => {
        const fixo = (p: number) => bandFixedFee(bandContaining(bandas, p)!, p);
        const liquido = (p: number) =>
            new Decimal(p).minus(new Decimal(p).times(20).dividedBy(100)).minus(fixo(p));
        expect(fixo(9).minus(fixo(8.99)).abs().lte(0.01)).toBe(true);
        expect(liquido(9).minus(liquido(8.99)).abs().lte(0.01)).toBe(true);
        expect(toMoney(fixo(9))).toBe(4.5);
    });

    it("varredura 0,30–20,00: o anúncio é monótono e a banda SEMPRE contém o anúncio", () => {
        let anterior = 0;
        const fora: number[] = [];
        for (let c = 30; c <= 2000; c += 1) {
            const base = c / 100;
            const r = grossUp(base, fees);
            expect(r.anuncio).not.toBeNull();
            if (r.anuncio! < anterior) fora.push(base);
            anterior = r.anuncio!;
            const [min, max] = r.appliedBand!;
            expect(r.anuncio!).toBeGreaterThanOrEqual(min);
            if (max !== null) expect(r.anuncio!).toBeLessThan(max);
        }
        expect(fora).toEqual([]);
    });
});

/**
 * O catálogo de MARÇO como fixture: o servido com as duas entradas Shopee devolvidas à tabela de
 * 01/03/2026 (FONTE-001 itens 1–3). O rótulo `catalogVersion` não é tocado nem citado (ADR-0029).
 */
function catalogoDeMarco(): FeeCatalog {
    const marco = structuredClone(servido);
    const shopee = marco.marketplaces.find((m) => m.marketplace === "SHOPEE")!;
    for (const entry of shopee.entries) {
        entry.effectiveDate = "2026-03-01";
        entry.lastReviewed = "2026-08-06";
        const bandas = entry.priceBands!;
        if (entry.determinants === null) {
            bandas[0]!.maxPrice = 8;
            bandas[1]!.minPrice = 8;
            bandas[1]!.fixedFee = 4;
        } else {
            bandas[0]!.fixedFee = 7;
        }
    }
    return marco;
}

describe("020 — SC-005: a MESMA intenção reprecifica de março para outubro", () => {
    const now = Date.parse("2026-12-12");
    const marco: CatalogContext = { catalog: catalogoDeMarco(), source: "catalog", now };
    const outubro: CatalogContext = { catalog: servido, source: "catalog", now };

    const formulario = (slot: Partial<ChannelSlotForm>): CalcFormValues => ({
        ...defaultCalcValues,
        channels: [{ ...defaultChannelSlot("SHOPEE"), ...slot }],
    });

    const varejo = (form: CalcFormValues, ctx: CatalogContext) => {
        const r = computeFromForm(form, ctx);
        expect(r.ok).toBe(true);
        expect(r.result!.precoVarejo).toBe(24.24);
        const ch = r.channels[0]!.result!;
        return { anuncio: ch.precoAnuncioVarejo, liquido: ch.recebidoLiquidoVarejo };
    };

    it.each([
        ["sem perfil respondido", 35.3, 35.93, {}],
        ["CPF + mais de 450 pedidos", 39.05, 39.68, { sellerType: "CPF", highVolume: "SIM" }],
    ] as const)("%s: anúncio R$ %s → R$ %s, líquido 24,24 nos dois", (_c, antes, depois, slot) => {
        const form = formulario(slot);
        const intencao = structuredClone(form);

        expect(varejo(form, marco)).toEqual({ anuncio: antes, liquido: 24.24 });
        expect(varejo(form, outubro)).toEqual({ anuncio: depois, liquido: 24.24 });
        // A intenção (perfil, categoria vazia, taxa não digitada) é a mesma antes e depois.
        expect(form).toEqual(intencao);
        expect(form.channels[0]).toMatchObject({ commissionPct: "", fixedFee: "" });
        expect(form.channels[0]!.category ?? "").toBe("");
    });
});
