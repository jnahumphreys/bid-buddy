import { describe, expect, it } from "vitest";
import { FeeMath, type Fee } from "./fees";

const fee = (p: Partial<Fee>): Fee => ({
  id: Math.random().toString(), label: "Fee", details: "", type: "percentage",
  value: 0, addTax: false, isOptional: false, ...p,
});

describe("FeeMath", () => {
  const premium = fee({ id: "bp", type: "percentage", value: 25, addTax: true });
  const internet = fee({ id: "net", type: "percentage", value: 3, isOptional: true });
  const lotFee = fee({ id: "lot", type: "fixed", value: 3 });

  it("totals hammer with percentage + tax", () => {
    expect(new FeeMath([premium], 20).total(100, [])).toBe(130);
  });

  it("rounds max bid down", () => {
    const m = new FeeMath([premium], 20);
    expect(m.maxBid(300, [])).toBe(230);
    expect(m.rawMaxBid(300, [])).toBeCloseTo(230.769, 2);
  });

  it("applies optional fees only when on", () => {
    const m = new FeeMath([premium, internet], 20);
    expect(m.total(100, [])).toBe(130);
    expect(m.total(100, ["net"])).toBe(133);
  });

  it("handles fixed fees and minimum budget", () => {
    const m = new FeeMath([premium, lotFee], 20);
    expect(m.total(100, [])).toBe(133);
    expect(m.minimumBudget([])).toBe(4.3);
    expect(m.maxBid(4, [])).toBeNull();
  });

  it("applies compulsory tax on hammer", () => {
    const t = fee({ type: "taxOnHammer" });
    expect(new FeeMath([t], 20).total(100, [])).toBe(120);
  });

  it("applies optional tax on hammer only when on", () => {
    const t = fee({ id: "vat", type: "taxOnHammer", isOptional: true });
    const m = new FeeMath([t], 20);
    expect(m.total(100, [])).toBe(100);
    expect(m.total(100, ["vat"])).toBe(120);
  });

  it("never adds tax on top of tax on hammer", () => {
    const t = fee({ type: "taxOnHammer", addTax: true });
    expect(new FeeMath([t], 20).total(100, [])).toBe(120);
  });
});
