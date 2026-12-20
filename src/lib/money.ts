const cache = new Map<string, Intl.NumberFormat>();

function fmt(currency: string, decimals: number) {
  const key = `${currency}-${decimals}`;
  let f = cache.get(key);
  if (!f) {
    try {
      f = new Intl.NumberFormat(undefined, {
        style: "currency",
        currency,
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      });
    } catch {
      f = new Intl.NumberFormat(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    }
    cache.set(key, f);
  }
  return f;
}

export function money(value: number, currency: string, decimals: number) {
  return fmt(currency, decimals).format(value);
}

/** Whole values without pence, others with 2 dp. */
export function moneyAuto(value: number, currency: string) {
  return money(value, currency, value % 1 === 0 ? 0 : 2);
}

export function currencySymbol(currency: string) {
  const part = fmt(currency, 0)
    .formatToParts(0)
    .find((p) => p.type === "currency");
  return part?.value ?? currency;
}

export function currencyName(currency: string) {
  try {
    return new Intl.DisplayNames(undefined, { type: "currency" }).of(currency) ?? currency;
  } catch {
    return currency;
  }
}

/** "25%", "2.5%" */
export function percent(value: number) {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(value) + "%";
}

export function cents(value: number) {
  return Math.round(value * 100) / 100;
}

/** Parses typed numbers, accepting "." or ",". */
export function parse(text: string): number | null {
  const cleaned = text.replace(",", ".").trim();
  if (cleaned === "" || cleaned === ".") return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

export function plain(v: number) {
  return v % 1 === 0 ? String(v) : v.toFixed(2);
}

/** Device locale currency, falling back to GBP. */
export function localeCurrency(): string {
  try {
    const region = new Intl.Locale(navigator.language).maximize().region;
    const map: Record<string, string> = {
      GB: "GBP", US: "USD", CA: "CAD", AU: "AUD", NZ: "NZD", CH: "CHF", SE: "SEK", NO: "NOK",
      DK: "DKK", JP: "JPY", ZA: "ZAR", IE: "EUR", FR: "EUR", DE: "EUR", ES: "EUR", IT: "EUR",
      NL: "EUR", BE: "EUR", AT: "EUR", PT: "EUR", FI: "EUR", GR: "EUR", LU: "EUR",
    };
    return (region && map[region]) || "GBP";
  } catch {
    return "GBP";
  }
}
