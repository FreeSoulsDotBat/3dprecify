import { grossUp } from "@3dprecify/pricing-core";
import { describe, expect, it } from "vitest";

import {
    type FeeCatalog,
    feeCatalogSchema,
    feeEntrySchema,
    STALENESS_DAYS,
} from "@/shared/fee-catalog";

import {
    entryToChannelFees,
    feeSealState,
    resolveShopeeSellerProfile,
    resolveSlot,
    resolveSlotEntry,
    slotDeterminants,
} from "./fee-prefill";
// SC-103 (US2, test-first): selecting a covered marketplace+modality pre-fills from the catalog with
// a dated seal; overriding flips it to "ajustado por você"; an uncovered combo resolves to nothing →
// manual + "sem referência" (never a fabricated number). Uses a fixture catalog (real curation is T022).

const catalog: FeeCatalog = feeCatalogSchema.parse({
    catalogVersion: "2026-07-07.t",
    schemaVersion: "1",
    generatedAt: "2026-07-07T00:00:00.000Z",
    marketplaces: [
        {
            marketplace: "MERCADO_LIVRE",
            entries: [
                {
                    determinants: { listingType: "CLASSICO" },
                    commissionPct: 12,
                    fixedFee: 6.75,
                    freight: { kind: "NONE" },
                    source: "Ajuda Mercado Livre",
                    sourceUrl: "https://www.mercadolivre.com.br/ajuda/",
                    effectiveDate: "2026-03-01",
                    lastReviewed: "2026-07-06",
                },
            ],
        },
        {
            marketplace: "SHOPEE",
            entries: [
                {
                    determinants: null,
                    commissionPct: null,
                    fixedFee: null,
                    priceBands: [{ minPrice: 0, maxPrice: 80, commissionPct: 20, fixedFee: 4 }],
                    freight: {
                        kind: "BAND_VOUCHER",
                        bands: [{ minPrice: 0, maxPrice: null, voucherCeiling: 20 }],
                    },
                    source: "Central do Vendedor Shopee",
                    sourceUrl: "https://seller.shopee.com.br/edu/article/26839",
                    effectiveDate: "2026-03-01",
                    lastReviewed: "2026-07-06",
                },
            ],
        },
    ],
});

const reviewedMs = Date.parse("2026-07-06");
const day = 24 * 60 * 60 * 1000;

describe("slotDeterminants — modality maps to the marketplace's key (A6)", () => {
    it("ML modality → listingType; Amazon → plan; Shopee/Outro → none", () => {
        expect(slotDeterminants("MERCADO_LIVRE", "CLASSICO")).toEqual({ listingType: "CLASSICO" });
        expect(slotDeterminants("AMAZON", "INDIVIDUAL")).toEqual({ plan: "INDIVIDUAL" });
        expect(slotDeterminants("SHOPEE", "")).toBeNull();
        expect(slotDeterminants("OUTRO", "")).toBeNull();
    });
});

describe("resolveSlotEntry — covered vs uncovered (SC-103)", () => {
    it("a covered ML Clássico slot resolves its sourced entry", () => {
        const e = resolveSlotEntry(catalog, "MERCADO_LIVRE", "CLASSICO");
        expect(e?.commissionPct).toBe(12);
        expect(e?.fixedFee).toBe(6.75);
    });

    it("Shopee (no modality) resolves the price-band entry", () => {
        const e = resolveSlotEntry(catalog, "SHOPEE", "");
        expect(e?.priceBands?.[0].commissionPct).toBe(20);
    });

    it("an uncovered combo (ML Premium) resolves to null → manual, no fabrication", () => {
        expect(resolveSlotEntry(catalog, "MERCADO_LIVRE", "PREMIUM")).toBeNull();
    });

    it("OUTRO is never in the catalog → always manual", () => {
        expect(resolveSlotEntry(catalog, "OUTRO", "")).toBeNull();
    });
});

describe("feeSealState — the honesty seal per slot (SC-103 / FR-107)", () => {
    const entry = resolveSlotEntry(catalog, "MERCADO_LIVRE", "CLASSICO");

    it("a covered slot from the served catalog → a fresh dated reference", () => {
        const s = feeSealState({ entry, source: "catalog", now: reviewedMs + day, edited: false });
        expect(s).toEqual({
            kind: "reference",
            source: "Ajuda Mercado Livre",
            reviewedOn: "2026-07-06",
            embedded: false,
            stale: false,
            // 019/PR-C (T052) — a entrada online carrega `sourceUrl`, para "Ver fonte" alcançar a fonte
            // real; a semente (embedded) NÃO carrega (13b·3) — cobre no describe de `embedded: true` abaixo.
            sourceUrl: "https://www.mercadolivre.com.br/ajuda/",
        });
    });

    it("the same slot from the bundled seed is marked embutida (offline)", () => {
        const s = feeSealState({ entry, source: "seed", now: reviewedMs + day, edited: false });
        expect(s).toMatchObject({ kind: "reference", embedded: true });
        // 019/PR-C (13b·3) — a semente não carrega sourceUrl: "Ver fonte" não teria página nenhuma
        // que o app tivesse de fato buscado ao empacotar, então o selo nem oferece a ação.
        expect(s).not.toHaveProperty("sourceUrl");
    });

    it("past the 30-day window the reference is flagged stale", () => {
        const s = feeSealState({
            entry,
            source: "catalog",
            now: reviewedMs + (STALENESS_DAYS + 1) * day,
            edited: false,
        });
        expect(s).toMatchObject({ kind: "reference", stale: true });
    });

    it("editing a pre-filled value flips the seal to 'ajustado por você'", () => {
        expect(feeSealState({ entry, source: "catalog", now: reviewedMs, edited: true })).toEqual({
            kind: "adjusted",
        });
    });

    it("an uncovered slot reads 'sem referência' — never a fabricated number", () => {
        expect(
            feeSealState({ entry: null, source: "catalog", now: reviewedMs, edited: false }),
        ).toEqual({ kind: "none" });
    });
});

describe("entryToChannelFees — map a resolved entry to the engine (SC-111)", () => {
    it("carries a price-band entry's bands + the co-funded voucher through (Shopee, FR-111a)", () => {
        const shopee = resolveSlotEntry(catalog, "SHOPEE", "");
        const fees = entryToChannelFees(shopee!);
        expect(fees.priceBands).toEqual([
            { minPrice: 0, maxPrice: 80, commissionPct: 20, fixedFee: 4 },
        ]);
        // The BAND_VOUCHER is carried to the engine (resolved by announce) — never dropped to a flat 0,
        // which used to overstate the líquido under an authoritative seal.
        expect(fees.freightVoucherBands).toEqual([
            { minPrice: 0, maxPrice: null, voucherCeiling: 20 },
        ]);
        expect(fees.freightCost).toBe(0); // not a flat cost — the voucher lives in freightVoucherBands
        expect(fees.freightIsEstimate).toBe(false);
    });

    it("the ML free-shipping ESTIMATE becomes an editable freightCost sealed 'estimativa'", () => {
        const mlEstimate = feeEntrySchema.parse({
            determinants: { listingType: "CLASSICO" },
            commissionPct: 12,
            fixedFee: 6.75,
            freight: { kind: "ESTIMATE", thresholdPrice: 79, defaultSubsidy: 20 },
            source: "Ajuda Mercado Livre",
            sourceUrl: "https://www.mercadolivre.com.br/ajuda/",
            effectiveDate: "2026-03-01",
            lastReviewed: "2026-07-06",
        });
        const fees = entryToChannelFees(mlEstimate);
        expect(fees.freightCost).toBe(20);
        expect(fees.freightIsEstimate).toBe(true);

        // SC-111: the subsidy lowers the líquido by exactly that amount vs. the no-freight gross-up.
        const withSubsidy = grossUp(42.98, { commissionPct: 12, fixedFee: 6.75, freightCost: 20 });
        const noFreight = grossUp(42.98, { commissionPct: 12, fixedFee: 6.75, freightCost: 0 });
        expect(noFreight.liquido! - withSubsidy.liquido!).toBeCloseTo(20, 2);
        expect(withSubsidy.anuncio).toBe(noFreight.anuncio); // freight is a post-deduction, not grossed up
    });
});

// ---------------------------------------------------------------------------------------------
// 014 US2 — the lookup actually USES the category. Before this, `slotDeterminants` sent only
// listingType/plan, so a category-keyed entry could never resolve and the whole feature would look
// broken. Rates below are MEASURED on the live APIs 2026-07-28.
// ---------------------------------------------------------------------------------------------

const prov = {
    freight: { kind: "NONE" as const },
    source: "Tabela de comissões Amazon",
    sourceUrl: "https://sellercentral.amazon.com.br/help/hub/reference/external/G200336920",
    effectiveDate: "2026-07-28",
    lastReviewed: "2026-07-28",
};

const catalog014: FeeCatalog = feeCatalogSchema.parse({
    catalogVersion: "2026-07-28.t",
    schemaVersion: "1",
    generatedAt: "2026-07-28T00:00:00.000Z",
    marketplaces: [
        {
            // Amazon PUBLISHES a catch-all ("Outros", 15%) — so Q5 says use it when no category is chosen.
            marketplace: "AMAZON",
            categorySpine: [
                { id: "casa", name: "Casa e Cozinha", parentId: null },
                { id: "casa-vasos", name: "Vasos e Cachepôs", parentId: "casa" },
            ],
            entries: [
                { ...prov, determinants: { plan: "PROFISSIONAL" }, commissionPct: 15, fixedFee: 0 },
                {
                    ...prov,
                    determinants: { plan: "PROFISSIONAL", category: "casa" },
                    commissionPct: 12,
                    fixedFee: 0,
                },
            ],
        },
        {
            // ML publishes NO catch-all — the rate varies 14–19% by category and there is no "Outros".
            // Q5 therefore says "sem referência" here; deriving one from the published range is forbidden.
            marketplace: "MERCADO_LIVRE",
            categorySpine: [
                { id: "MLB1051", name: "Celulares e Telefones", parentId: null },
                { id: "MLB1055", name: "Celulares e Smartphones", parentId: "MLB1051" },
                { id: "MLB439224", name: "Apoio para Celulares", parentId: "MLB1051" },
            ],
            entries: [
                {
                    ...prov,
                    determinants: { listingType: "gold_pro", category: "MLB1051" },
                    commissionPct: 18,
                    fixedFee: 0,
                },
                {
                    ...prov,
                    determinants: { listingType: "gold_pro", category: "MLB1055" },
                    commissionPct: 16,
                    fixedFee: 0,
                },
            ],
        },
    ],
});

describe("slotDeterminants — the category axis (US2)", () => {
    it("carries the category when the seller chose one", () => {
        expect(slotDeterminants("MERCADO_LIVRE", "gold_pro", "MLB1055")).toEqual({
            listingType: "gold_pro",
            category: "MLB1055",
        });
        expect(slotDeterminants("AMAZON", "PROFISSIONAL", "casa")).toEqual({
            plan: "PROFISSIONAL",
            category: "casa",
        });
    });

    it("omits it entirely when there is none — never an empty string", () => {
        expect(slotDeterminants("MERCADO_LIVRE", "gold_pro")).toEqual({ listingType: "gold_pro" });
        expect(slotDeterminants("MERCADO_LIVRE", "gold_pro", "")).toEqual({
            listingType: "gold_pro",
        });
    });

    it("marketplaces with no category axis stay unaffected", () => {
        expect(slotDeterminants("SHOPEE", "", "casa")).toBeNull();
    });
});

describe("resolveSlot — Q5: catch-all only where the marketplace publishes one", () => {
    it("a chosen category resolves its own rate", () => {
        const r = resolveSlot(catalog014, "AMAZON", "PROFISSIONAL", "casa");
        expect(r.entry?.commissionPct).toBe(12);
        expect(r.viaCatchAll).toBe(false);
        expect(r.originCategoryId).toBe("casa");
    });

    it("a category with no entry inherits, and the ORIGIN is the ancestor that had one", () => {
        const r = resolveSlot(catalog014, "AMAZON", "PROFISSIONAL", "casa-vasos");
        expect(r.entry?.commissionPct).toBe(12);
        expect(r.originCategoryId).toBe("casa"); // the number is the PARENT's — the seal must say so
        expect(r.viaCatchAll).toBe(false);
    });

    it("NO category on a marketplace WITH a published catch-all → uses it, flagged as catch-all", () => {
        const r = resolveSlot(catalog014, "AMAZON", "PROFISSIONAL");
        expect(r.entry?.commissionPct).toBe(15);
        expect(r.viaCatchAll).toBe(true);
        expect(r.originCategoryId).toBeNull();
    });

    // The other half of Q5, and the one that is easy to get wrong: ML publishes a RANGE (14–19%), not a
    // catch-all. Deriving one would violate SC-804 — a hole in the source stays a hole.
    it("NO category on a marketplace WITHOUT a catch-all → nothing, never a derived one", () => {
        const r = resolveSlot(catalog014, "MERCADO_LIVRE", "gold_pro");
        expect(r.entry).toBeNull();
        expect(r.viaCatchAll).toBe(false);
    });
});

describe("feeSealState — names the category, and distinguishes catch-all from no reference", () => {
    const now = Date.parse("2026-07-28") + day;

    it("a category-resolved slot names the category the number is FOR", () => {
        const r = resolveSlot(catalog014, "AMAZON", "PROFISSIONAL", "casa-vasos");
        const s = feeSealState({
            entry: r.entry,
            source: "catalog",
            now,
            edited: false,
            originCategoryName: "Casa e Cozinha",
            viaCatchAll: r.viaCatchAll,
        });
        expect(s).toMatchObject({ kind: "reference", originCategoryName: "Casa e Cozinha" });
    });

    it("a catch-all slot reads as catch-all, NOT as a plain reference", () => {
        const r = resolveSlot(catalog014, "AMAZON", "PROFISSIONAL");
        const s = feeSealState({
            entry: r.entry,
            source: "catalog",
            now,
            edited: false,
            viaCatchAll: r.viaCatchAll,
        });
        expect(s.kind).toBe("catchAll");
    });

    it("no entry at all still reads 'sem referência' — the two are never conflated", () => {
        const r = resolveSlot(catalog014, "MERCADO_LIVRE", "gold_pro");
        const s = feeSealState({ entry: r.entry, source: "catalog", now, edited: false });
        expect(s.kind).toBe("none");
    });

    it("an edited value still wins over everything, catch-all included", () => {
        const r = resolveSlot(catalog014, "AMAZON", "PROFISSIONAL");
        const s = feeSealState({
            entry: r.entry,
            source: "catalog",
            now,
            edited: true,
            viaCatchAll: r.viaCatchAll,
        });
        expect(s.kind).toBe("adjusted");
    });
});

// 014/T013c (SC-808) — NÃO-REGRESSÃO de quem NÃO escolhe categoria.
//
// É o estado de 100% dos usuários no dia do merge, e continua sendo o de quem nunca tocar no seletor:
// a categoria é OPCIONAL como portão (nada bloqueia um cálculo sem ela). O 014 acrescentou um eixo à
// busca do catálogo, e o risco que este bloco existe para prender é o eixo novo mudar o caminho ANTIGO
// — que ninguém pediu para mudar.
//
// A distinção que o bloco NÃO pode borrar: onde o marketplace NÃO tem eixo de categoria, o caminho sem
// categoria tem de ser idêntico ao de antes do 014. Onde ele TEM eixo (Amazon), um slot sem categoria
// passar a receber o catch-all publicado é mudança DELIBERADA (Q5/T094), não regressão — e por isso
// ela é asserida como diferença esperada, não escondida.
describe("T013c — quem não escolhe categoria não é afetado pelo eixo novo (SC-808)", () => {
    it("a chave `category` é OMITIDA, nunca enviada vazia — o resolvedor casa conjuntos exatos", () => {
        expect(slotDeterminants("MERCADO_LIVRE", "CLASSICO")).toEqual({ listingType: "CLASSICO" });
        expect(slotDeterminants("MERCADO_LIVRE", "CLASSICO", "")).toEqual({
            listingType: "CLASSICO",
        });
        expect(slotDeterminants("AMAZON", "PROFISSIONAL")).toEqual({ plan: "PROFISSIONAL" });
        // Uma chave `category: ""` casaria com NADA, e o slot cairia em "sem referência" sem motivo.
        expect(slotDeterminants("AMAZON", "PROFISSIONAL")).not.toHaveProperty("category");
    });

    // Shopee: nenhum eixo de categoria, `determinants: null`. É o caso onde qualquer desvio seria
    // regressão pura, porque não há decisão nova a tomar.
    it("marketplace SEM eixo de categoria: mesma entrada, mesmo selo, sem sinal de catch-all", () => {
        const semCat = resolveSlot(catalog, "SHOPEE", "PADRAO");
        expect(semCat.entry?.source).toBe("Central do Vendedor Shopee");
        expect(semCat.viaCatchAll).toBe(false);
        expect(semCat.originCategoryId).toBeNull();

        const seal = feeSealState({
            entry: semCat.entry,
            source: "catalog",
            now: reviewedMs,
            edited: false,
            viaCatchAll: semCat.viaCatchAll,
        });
        expect(seal.kind).toBe("reference");
        // "categoria não informada" aqui inventaria uma escolha que o vendedor nunca recebeu.
        expect(seal).not.toHaveProperty("originCategoryName");
    });

    it("ML sem categoria continua resolvendo pela modalidade, exatamente como antes do 014", () => {
        const antes = resolveSlot(catalog, "MERCADO_LIVRE", "CLASSICO");
        expect(antes.entry?.commissionPct).toBe(12);
        expect(antes.entry?.fixedFee).toBe(6.75);
        expect(antes.viaCatchAll).toBe(false);
        // E as taxas chegam ao motor iguais — o pré-fill é o que o vendedor vê no campo.
        expect(entryToChannelFees(antes.entry!)).toMatchObject({
            commissionPct: 12,
            fixedFee: 6.75,
        });
    });

    // O contraste, dito em vez de escondido: com eixo, o slot sem categoria MUDA — e a mudança é a
    // decisão Q5, com selo próprio que se recusa a passar por "a taxa da sua categoria".
    it("marketplace COM eixo: o slot sem categoria muda de propósito, e o selo diz que mudou", () => {
        const semCat = resolveSlot(catalog014, "AMAZON", "PROFISSIONAL");
        expect(semCat.viaCatchAll).toBe(true);
        const seal = feeSealState({
            entry: semCat.entry,
            source: "catalog",
            now: Date.parse("2026-07-28"),
            edited: false,
            viaCatchAll: semCat.viaCatchAll,
        });
        expect(seal.kind).toBe("catchAll");
    });

    // Offline é o mesmo caminho: a origem do valor muda o SELO, nunca a resolução.
    it("offline (semente) sem categoria resolve a MESMA entrada — só a origem do selo muda", () => {
        const online = resolveSlot(catalog, "SHOPEE", "PADRAO");
        const seal = (source: "seed" | "catalog") =>
            feeSealState({
                entry: online.entry,
                source,
                now: reviewedMs,
                edited: false,
                viaCatchAll: online.viaCatchAll,
            });
        expect(seal("seed")).toMatchObject({ kind: "reference", embedded: true });
        expect(seal("catalog")).toMatchObject({ kind: "reference", embedded: false });
    });
});

// 016/PR-F (T061/T064-UI/T065-UI) — o SEAM do formulário: as DUAS perguntas da tela viram o
// determinante ÚNICO que a fee-prefill.ts:slotDeterminants já sabia ler (RA5 — um mapeamento só).
describe("resolveShopeeSellerProfile — o mapeamento das DUAS perguntas (US17, FR-926, T057)", () => {
    it("CPF + mais de 450 pedidos/90 dias → CPF_ALTO_VOLUME", () => {
        expect(resolveShopeeSellerProfile("CPF", "SIM")).toBe("CPF_ALTO_VOLUME");
    });

    it.each([
        ["CNPJ", "SIM"],
        ["CNPJ", "NAO"],
        ["CNPJ", ""],
        ["CPF", "NAO"],
        ["CPF", ""],
        ["", "SIM"],
        ["", ""],
        [undefined, undefined],
    ] as const)("%s + %s → catch-all (null), byte-idêntico", (sellerType, highVolume) => {
        expect(resolveShopeeSellerProfile(sellerType, highVolume)).toBeNull();
    });
});

describe("slotDeterminants — o perfil Shopee (US17, RA5)", () => {
    it("Shopee sem perfil respondido continua null — o slot de hoje, intocado", () => {
        expect(slotDeterminants("SHOPEE", "", undefined, null)).toBeNull();
        expect(slotDeterminants("SHOPEE", "")).toBeNull();
    });

    it("Shopee com sellerProfile resolvido vira o determinante — e SÓ ele (Shopee não tem modalidade)", () => {
        expect(slotDeterminants("SHOPEE", "", undefined, "CPF_ALTO_VOLUME")).toEqual({
            sellerProfile: "CPF_ALTO_VOLUME",
        });
    });

    it("um sellerProfile passado para outro marketplace é ignorado — o eixo é da Shopee", () => {
        expect(slotDeterminants("MERCADO_LIVRE", "CLASSICO", undefined, "CPF_ALTO_VOLUME")).toEqual(
            {
                listingType: "CLASSICO",
            },
        );
    });
});
