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

  it("tax on hammer is always applied", () => {
    const t = fee({ type: "taxOnHammer", isOptional: true });
    expect(new FeeMath([t], 20).total(100, [])).toBe(120);
  });
});
