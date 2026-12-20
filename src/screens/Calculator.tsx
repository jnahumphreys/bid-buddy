import { useEffect, useState } from "react";
import { Button, GroupedCard, HelpText, RowTitle, SectionHeading, Segmented, Sheet, Switch, ViewHeader } from "../components/ui";
import { Info } from "../components/icons";
import { feeSummary, isOptional } from "../lib/fees";
import { cents, currencySymbol, money, moneyAuto } from "../lib/money";
import {
  actions, budgetValue, currentInput, hammerValue, math, maxBidForBudget, useApp, type AppState, type CalcMode,
} from "../lib/store";

/** 1.1 Calculator. Not a scroll view: the max bid is always above the fold. */
export function Calculator() {
  const s = useApp();
  const [fees, setFees] = useState(false);
  const [breakdown, setBreakdown] = useState(false);

  // Hardware keyboard: digits, ".", Backspace/Delete/Escape = AC.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (fees || breakdown || e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^[0-9]$/.test(e.key)) actions.press(e.key);
      else if (e.key === "." || e.key === ",") actions.press(".");
      else if (e.key === "Backspace" || e.key === "Delete" || e.key === "Escape") actions.allClear();
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fees, breakdown]);

  return (
    <div className="flex h-full flex-col overflow-y-auto px-5">
      <h1 className="pt-2.5 text-[34px] leading-[41px] font-extrabold tracking-[-0.8px] short:text-[28px] short:leading-[34px]">Calculator</h1>

      <div className="mt-3 short:mt-2">
        <Segmented<CalcMode>
          label="Mode"
          value={s.calc.mode}
          onChange={actions.setMode}
          options={[
            { value: "maxBid", title: "Max bid" },
            { value: "totalCost", title: "Total cost" },
          ]}
        />
      </div>

      <InputCard s={s} />
      <ResultCard s={s} onInfo={() => setBreakdown(true)} />

      <div className="mt-3 flex shrink-0 gap-2 short:mt-2">
        <Button kind="tertiary" full onClick={() => setFees(true)}>
          Fees
        </Button>
        <Button kind="tertiary" full onClick={() => actions.setPad(s.calc.pad === "quickBid" ? "keypad" : "quickBid")}>
          {s.calc.pad === "quickBid" ? "Keypad" : "Quick bid"}
        </Button>
      </div>

      <div className="mt-3 mb-[28px] shrink-0 short:mt-2 short:mb-3">{s.calc.pad === "quickBid" ? <QuickBidPad s={s} /> : <Keypad />}</div>

      <FeesSheet s={s} open={fees} onClose={() => setFees(false)} />
      <BreakdownSheet s={s} open={breakdown} onClose={() => setBreakdown(false)} />
    </div>
  );
}

// M1 Input card
function InputCard({ s }: { s: AppState }) {
  const isMax = s.calc.mode === "maxBid";
  const bid = maxBidForBudget(s);
  const showSync = !isMax && s.calc.hammer === "" && bid !== null;
  return (
    <div className="mt-3 flex h-[60px] shrink-0 short:mt-2 short:h-[52px] items-center justify-between rounded-control border border-input-border bg-cream px-[18px]">
      <span className="text-[19px] font-bold">{isMax ? "Budget:" : "Bid:"}</span>
      {showSync ? (
        <Button kind="tint" size="small" onClick={actions.useMaxBid}>
          Use max bid {money(bid, s.settings.currencyCode, 0)}
        </Button>
      ) : (
        <output aria-live="polite" className="tabular truncate text-[28px] font-extrabold tracking-[-1.5px] text-label">
          {display(currentInput(s), s.settings.currencyCode)}
        </output>
      )}
    </div>
  );
}

/** Shows what was typed with grouping and currency symbol: "£1,250.5". */
function display(raw: string, currency: string) {
  const sym = currencySymbol(currency);
  if (!raw) return `${sym}0`;
  const [whole, frac] = raw.split(".");
  const w = new Intl.NumberFormat().format(Number(whole || "0"));
  return sym + w + (frac !== undefined ? "." + frac : "");
}

/** Everything the result card and Breakdown sheet show. */
function resultModel(s: AppState) {
  const cur = s.settings.currencyCode;
  const m = math(s);
  const on = s.calc.optionalOn;
  const isMax = s.calc.mode === "maxBid";

  if (isMax) {
    const budget = budgetValue(s);
    const bid = budget > 0 ? m.maxBid(budget, on) : null;
    const hammer = bid ?? 0;
    const total = m.total(hammer, on);
    const invalid = bid === null;
    const min = m.minimumBudget(on);
    return {
      isMax, invalid, hammer, total,
      label: "Bid up to:",
      figure: money(hammer, cur, 0),
      note: invalid ? "Enter your budget" : `Total ${money(total, cur, 2)}`,
      sub: invalid ? (min !== null ? `Minimum ${money(min, cur, 2)}` : null) : `Inc fees of ${money(total - hammer, cur, 2)}`,
      raw: budget > 0 ? m.rawMaxBid(budget, on) : null,
    };
  }
  const hammer = hammerValue(s);
  const invalid = hammer <= 0;
  const total = invalid ? 0 : m.total(hammer, on);
  let sub: string | null = null;
  const budget = budgetValue(s);
  if (!invalid && budget > 0) {
    const diff = cents(total - budget);
    const of = ` of ${moneyAuto(budget, cur)}`;
    sub = diff > 0 ? `${money(diff, cur, 2)} over budget${of}` : diff < 0 ? `${money(-diff, cur, 2)} under budget${of}` : `On budget${of}`;
  }
  return {
    isMax, invalid, hammer, total,
    label: "Total cost:",
    figure: invalid ? money(0, cur, 0) : money(total, cur, total >= 10_000 ? 0 : 2),
    note: invalid ? "Enter a hammer price" : `Inc fees of ${money(total - hammer, cur, 2)}`,
    sub,
    raw: null,
  };
}

// O1 Result card
function ResultCard({ s, onInfo }: { s: AppState; onInfo: () => void }) {
  const r = resultModel(s);
  const long = r.figure.length > 9;
  return (
    <section
      aria-label="Result"
      className="mt-2 flex min-h-[196px] flex-1 flex-col justify-end rounded-card bg-orange px-[18px] pt-3.5 pb-4 text-cream short:min-h-[164px] short:pt-3 short:pb-3"
    >
      <div className="text-[19px] font-bold">{r.label}</div>
      <div
        aria-live="polite"
        className={`tabular truncate leading-[64px] font-extrabold tracking-[-1.5px] short:text-[46px] short:leading-[52px] ${long ? "text-[46px]" : "text-[58px]"}`}
      >
        {r.figure}
      </div>
      <div className="mt-3 border-t border-cream/45 pt-3 short:mt-2 short:pt-1">
        <div className="flex h-[38px] items-center gap-2.5">
          <span className="flex-1 truncate text-[17px] leading-[22px] font-semibold">{r.note}</span>
          {!r.invalid && (
            <button
              type="button"
              aria-label="Breakdown"
              onClick={onInfo}
              className="-mr-[7px] grid size-10 place-items-center rounded-control active:bg-cream/15"
            >
              <Info className="size-[26px]" />
            </button>
          )}
        </div>
      </div>
      <div className="h-4 truncate text-[13px] leading-4 font-medium opacity-85">{r.sub ?? "\u00a0"}</div>
    </section>
  );
}

const keyClass =
  "flex items-center justify-center rounded-key bg-cream text-ink select-none transition-colors active:bg-track";

// O2 Keypad: 58px cream keys, radius 14, 8px gaps.
function Keypad() {
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "AC"];
  return (
    <div className="grid grid-cols-3 gap-2">
      {keys.map((k) => (
        <button
          key={k}
          type="button"
          aria-label={k === "AC" ? "All clear" : k === "." ? "Decimal point" : k}
          onClick={() => (k === "AC" ? actions.allClear() : actions.press(k))}
          className={`${keyClass} h-[58px] short:h-[44px] ${k === "AC" ? "text-[22px] font-bold" : "text-[26px] font-bold"}`}
        >
          {k}
        </button>
      ))}
    </div>
  );
}

// O2 Quick bid pad: steps, then − / + direction and AC.
function QuickBidPad({ s }: { s: AppState }) {
  const steps = [1, 5, 10, 25, 50, 75, 100, 250];
  const sub = s.calc.direction === "subtract";
  const dir = (sym: string, d: "add" | "subtract", label: string) => {
    const on = s.calc.direction === d;
    return (
      <button
        type="button"
        aria-label={label}
        aria-pressed={on}
        onClick={() => actions.setDirection(d)}
        className={`h-[58px] rounded-key text-[28px] font-extrabold short:h-[44px] ${on ? "bg-tint text-label" : "bg-cream text-ink"}`}
      >
        {sym}
      </button>
    );
  };
  return (
    <div className="grid grid-cols-4 gap-2">
      {steps.map((n) => (
        <button
          key={n}
          type="button"
          aria-label={`${sub ? "Subtract" : "Add"} ${n}`}
          onClick={() => actions.step(n)}
          className={`${keyClass} h-[90px] text-[24px] font-extrabold short:h-[60px]`}
        >
          {n}
        </button>
      ))}
      {dir("−", "subtract", "Subtract")}
      {dir("+", "add", "Add")}
      <button
        type="button"
        aria-label="All clear"
        onClick={actions.allClear}
        className={`${keyClass} col-span-2 h-[58px] text-[22px] font-bold short:h-[44px]`}
      >
        AC
      </button>
    </div>
  );
}

// 1.2 Fees sheet: optional fees as switches, compulsory marked "Applied".
function FeesSheet({ s, open, onClose }: { s: AppState; open: boolean; onClose: () => void }) {
  const optional = s.fees.filter(isOptional);
  const compulsory = s.fees.filter((f) => !isOptional(f));
  return (
    <Sheet open={open} onClose={onClose} label="Fees">
      <div className="overflow-y-auto px-5 pt-3 pb-[calc(34px+env(safe-area-inset-bottom))]">
        <ViewHeader title="Fees" onClose={onClose} />
        {s.fees.length === 0 ? (
          <HelpText className="mt-4">No fees yet. Add your auction house's fees in Manage fees and they'll show here.</HelpText>
        ) : (
          <>
            <div className="mt-4 flex flex-col gap-1.5">
              <SectionHeading>Optional</SectionHeading>
              <GroupedCard>
                {optional.length === 0 && <div className="py-3.5 text-[15px] text-muted">No optional fees</div>}
                {optional.map((f) => (
                  <div key={f.id} className="flex items-center justify-between gap-3 py-2.5">
                    <RowTitle title={f.label} subtitle={feeSummary(f, s.settings)} />
                    <Switch label={f.label} on={s.calc.optionalOn.includes(f.id)} onChange={(v) => actions.setOptional(f.id, v)} />
                  </div>
                ))}
              </GroupedCard>
            </div>
            {compulsory.length > 0 && (
              <div className="mt-4 flex flex-col gap-1.5">
                <SectionHeading>Compulsory</SectionHeading>
                <GroupedCard>
                  {compulsory.map((f) => (
                    <div key={f.id} className="flex items-center justify-between gap-3 py-2.5">
                      <RowTitle title={f.label} subtitle={feeSummary(f, s.settings)} />
                      <span className="text-[15px] text-muted">Applied</span>
                    </div>
                  ))}
                </GroupedCard>
              </div>
            )}
          </>
        )}
      </div>
    </Sheet>
  );
}

// 1.3 Breakdown sheet: hammer, each fee, total.
function BreakdownSheet({ s, open, onClose }: { s: AppState; open: boolean; onClose: () => void }) {
  const r = resultModel(s);
  const cur = s.settings.currencyCode;
  const lines = math(s).breakdown(r.hammer, s.calc.optionalOn, s.settings);
  const row = (key: string, title: string, subtitle: string, amount: number) => (
    <div key={key} className="flex items-center justify-between gap-3 py-2.5">
      <RowTitle title={title} subtitle={subtitle} />
      <span className="tabular text-[15px] text-muted">{money(amount, cur, 2)}</span>
    </div>
  );
  return (
    <Sheet open={open} onClose={onClose} label="Breakdown">
      <div className="overflow-y-auto px-5 pt-3 pb-[calc(34px+env(safe-area-inset-bottom))]">
        <ViewHeader title="Breakdown" onClose={onClose} />
        <div className="mt-4">
          <GroupedCard>
            {row("hammer", "Hammer price", r.isMax ? "Bid up to" : "Your bid", r.hammer)}
            {lines.map((l) => row(l.id, l.name, l.detail, l.amount))}
            <div className="flex h-14 items-center justify-between text-[18px]">
              <span className="font-extrabold">Total</span>
              <span className="tabular">{money(r.total, cur, 2)}</span>
            </div>
          </GroupedCard>
        </div>
        {r.isMax && r.raw !== null && cents(r.raw) > r.hammer && (
          <HelpText className="mt-3 px-1">Rounded down from {money(r.raw, cur, 2)}.</HelpText>
        )}
      </div>
    </Sheet>
  );
}
