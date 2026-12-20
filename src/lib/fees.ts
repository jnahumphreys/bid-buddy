import { cents, money, percent } from "./money";

export type FeeType = "percentage" | "fixed" | "taxOnHammer";

export const FEE_TYPES: { value: FeeType; title: string; subtitle: string }[] = [
  { value: "percentage", title: "Percentage", subtitle: "Of the hammer price" },
  { value: "fixed", title: "Fixed amount", subtitle: "The same every lot" },
  { value: "taxOnHammer", title: "Tax on hammer", subtitle: "Tax rate from Settings" },
];

/**
 * A user-defined auction fee.
 * - Percentage fees are charged on the hammer price only (no compounding).
 * - Tax on hammer has no value and no toggles: always compulsory, uses the global tax rate.
 */
export interface Fee {
  id: string;
  label: string;
  details: string;
  type: FeeType;
  value: number;
  addTax: boolean;
  isOptional: boolean;
}

export interface Settings {
  currencyCode: string;
  taxName: string;
  taxRate: number;
}

export const isOptional = (f: Fee) => (f.type === "taxOnHammer" ? false : f.isOptional);
const addsTax = (f: Fee) => (f.type === "taxOnHammer" ? false : f.addTax);

/** Multiplier on the hammer this fee adds, e.g. 0.30 for 25% + 20% VAT. */
export function feeRate(f: Fee, taxRate: number) {
  const taxFactor = addsTax(f) ? 1 + taxRate / 100 : 1;
  if (f.type === "percentage") return (f.value / 100) * taxFactor;
  if (f.type === "taxOnHammer") return taxRate / 100;
  return 0;
}

/** Flat amount this fee adds whatever the hammer. */
export function feeFixed(f: Fee, taxRate: number) {
  if (f.type !== "fixed") return 0;
  return f.value * (addsTax(f) ? 1 + taxRate / 100 : 1);
}

export function feeAmount(f: Fee, hammer: number, taxRate: number) {
  return hammer * feeRate(f, taxRate) + feeFixed(f, taxRate);
}

/** "25% + VAT", "£3.00 + VAT", "20% of hammer" */
export function feeSummary(f: Fee, s: Settings) {
  const taxName = s.taxName.trim() || "tax";
  if (f.type === "percentage") return percent(f.value) + (addsTax(f) ? ` + ${taxName}` : "");
  if (f.type === "fixed") return money(f.value, s.currencyCode, 2) + (addsTax(f) ? ` + ${taxName}` : "");
  return `${percent(s.taxRate)} of hammer`;
}

/** Pure fee maths. Total = hammer × rate + fixed, where rate = 1 + Σ percentage parts. */
export class FeeMath {
  constructor(private fees: Fee[], private taxRate: number) {}

  active(optionalOn: string[]) {
    return this.fees.filter((f) => !isOptional(f) || optionalOn.includes(f.id));
  }

  rate(active: Fee[]) {
    return 1 + active.reduce((a, f) => a + feeRate(f, this.taxRate), 0);
  }

  fixed(active: Fee[]) {
    return active.reduce((a, f) => a + feeFixed(f, this.taxRate), 0);
  }

  rawMaxBid(budget: number, optionalOn: string[]) {
    const a = this.active(optionalOn);
    return (budget - this.fixed(a)) / this.rate(a);
  }

  /** Max bid rounded DOWN to a whole unit. Null when the budget can't cover a 1 unit bid. */
  maxBid(budget: number, optionalOn: string[]): number | null {
    const bid = Math.floor(this.rawMaxBid(budget, optionalOn) + 1e-9);
    return bid >= 1 ? bid : null;
  }

  total(hammer: number, optionalOn: string[]) {
    const a = this.active(optionalOn);
    return cents(hammer * this.rate(a) + this.fixed(a));
  }

  /** Minimum budget = cost of a 1 unit bid. Only when fixed fees exist. */
  minimumBudget(optionalOn: string[]): number | null {
    const a = this.active(optionalOn);
    const f = this.fixed(a);
    if (f <= 0) return null;
    return Math.ceil((this.rate(a) + f) * 100 - 1e-9) / 100;
  }

  breakdown(hammer: number, optionalOn: string[], s: Settings) {
    return this.active(optionalOn).map((f) => ({
      id: f.id,
      name: f.label,
      detail: feeSummary(f, s),
      amount: cents(feeAmount(f, hammer, this.taxRate)),
    }));
  }
}
