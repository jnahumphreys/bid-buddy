import { useSyncExternalStore } from "react";
import { FeeMath, isOptional, type Fee, type Settings } from "./fees";
import { localeCurrency, parse, plain, cents } from "./money";
import { getItem, setItem } from "./storage";

export type CalcMode = "maxBid" | "totalCost";
export type PadKind = "keypad" | "quickBid";
export type Direction = "add" | "subtract";

/** What the calculator remembers between launches. */
export interface CalcState {
  mode: CalcMode;
  budget: string;
  hammer: string;
  optionalOn: string[];
  pad: PadKind;
  direction: Direction;
}

export interface AppState {
  fees: Fee[];
  settings: Settings;
  calc: CalcState;
}

const KEY = "state.v1";

const initial = (): AppState => ({
  fees: [],
  settings: { currencyCode: localeCurrency(), taxName: "VAT", taxRate: 20 },
  calc: { mode: "maxBid", budget: "", hammer: "", optionalOn: [], pad: "keypad", direction: "add" },
});

let state: AppState = initial();
const listeners = new Set<() => void>();

export async function loadState() {
  const saved = await getItem<Partial<AppState>>(KEY);
  if (saved) {
    const base = initial();
    state = {
      fees: saved.fees ?? base.fees,
      settings: { ...base.settings, ...saved.settings },
      calc: { ...base.calc, ...saved.calc },
    };
  }
}

function set(next: AppState) {
  state = next;
  listeners.forEach((l) => l());
  void setItem(KEY, state);
}

export function useApp(): AppState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
  );
}

export const math = (s: AppState = state) => new FeeMath(s.fees, s.settings.taxRate);

export const budgetValue = (s: AppState = state) => parse(s.calc.budget) ?? 0;
export const hammerValue = (s: AppState = state) => parse(s.calc.hammer) ?? 0;

export function maxBidForBudget(s: AppState = state): number | null {
  const b = budgetValue(s);
  return b > 0 ? math(s).maxBid(b, s.calc.optionalOn) : null;
}

export const currentInput = (s: AppState = state) =>
  s.calc.mode === "maxBid" ? s.calc.budget : s.calc.hammer;

/** Typing a budget copies the max bid into Total cost as the hammer. */
function withSyncedHammer(s: AppState): AppState {
  const bid = maxBidForBudget(s);
  return { ...s, calc: { ...s.calc, hammer: bid ? String(bid) : "" } };
}

function setCalc(patch: Partial<CalcState>) {
  set({ ...state, calc: { ...state.calc, ...patch } });
}

function setCurrentInput(value: string) {
  if (state.calc.mode === "maxBid") {
    set(withSyncedHammer({ ...state, calc: { ...state.calc, budget: value } }));
  } else {
    setCalc({ hammer: value });
  }
}

export const actions = {
  press(key: string) {
    let cur = currentInput();
    if (key === ".") {
      if (cur.includes(".")) return;
      setCurrentInput((cur || "0") + ".");
      return;
    }
    const dot = cur.indexOf(".");
    if (dot >= 0 && cur.length - dot > 2) return;
    if (cur.replace(".", "").length >= 7) return;
    if (cur === "0") cur = "";
    setCurrentInput(cur + key);
  },

  /** AC: in Max bid clears both modes; in Total cost clears only the hammer. */
  allClear() {
    if (state.calc.mode === "maxBid") setCalc({ budget: "", hammer: "" });
    else setCalc({ hammer: "" });
  },

  step(amount: number) {
    const signed = state.calc.direction === "add" ? amount : -amount;
    const next = Math.max(0, cents((parse(currentInput()) ?? 0) + signed));
    setCurrentInput(next > 0 ? plain(next) : "");
  },

  setMode: (mode: CalcMode) => setCalc({ mode }),
  setPad: (pad: PadKind) => setCalc({ pad }),
  setDirection: (direction: Direction) => setCalc({ direction }),

  /** Toggling fees in Max bid resets the hammer to the new max bid. */
  setOptional(id: string, on: boolean) {
    const ids = state.calc.optionalOn.filter((x) => x !== id);
    if (on) ids.push(id);
    const next = { ...state, calc: { ...state.calc, optionalOn: ids } };
    set(next.calc.mode === "maxBid" ? withSyncedHammer(next) : next);
  },

  useMaxBid() {
    const bid = maxBidForBudget();
    if (bid) setCalc({ hammer: String(bid) });
  },

  upsertFee(fee: Fee) {
    const exists = state.fees.some((f) => f.id === fee.id);
    const fees = exists ? state.fees.map((f) => (f.id === fee.id ? fee : f)) : [...state.fees, fee];
    commitFees(fees);
  },

  deleteFee(id: string) {
    commitFees(state.fees.filter((f) => f.id !== id));
  },

  updateSettings(patch: Partial<Settings>) {
    set({ ...state, settings: { ...state.settings, ...patch } });
  },
};

function commitFees(fees: Fee[]) {
  const optionalIds = new Set(fees.filter(isOptional).map((f) => f.id));
  let next: AppState = {
    ...state,
    fees,
    calc: { ...state.calc, optionalOn: state.calc.optionalOn.filter((id) => optionalIds.has(id)) },
  };
  if (next.calc.mode === "maxBid") next = withSyncedHammer(next);
  set(next);
}
