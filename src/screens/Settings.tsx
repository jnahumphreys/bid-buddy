import { useEffect, useState } from "react";
import { Button, Field, HelpText, SectionHeading, Select } from "../components/ui";
import { currencyName, currencySymbol, parse } from "../lib/money";
import { actions, useApp } from "../lib/store";
import { persistenceState, requestPersistence, type PersistState } from "../lib/storage";
import { useInstallPrompt } from "../lib/pwa";

const CODES = ["GBP", "EUR", "USD", "CAD", "AUD", "NZD", "CHF", "SEK", "NOK", "DKK", "JPY", "ZAR"];

/** Settings (V1): currency and tax preferences. */
export function Settings() {
  const { settings } = useApp();
  const [taxName, setTaxName] = useState(settings.taxName);
  const [taxRate, setTaxRate] = useState(String(settings.taxRate));
  const [persist, setPersist] = useState<PersistState | null>(null);
  const install = useInstallPrompt();

  useEffect(() => {
    void persistenceState().then(setPersist);
  }, []);

  const codes = CODES.includes(settings.currencyCode) ? CODES : [settings.currencyCode, ...CODES];

  const row = "flex h-[50px] items-center justify-between rounded-row border border-input-border bg-cream px-[14px]";

  return (
    <div className="h-full overflow-y-auto px-5 pb-6">
      <h1 className="pt-2.5 text-[34px] leading-[41px] font-extrabold tracking-[-0.8px]">Settings</h1>

      <div className="mt-[18px] flex flex-col gap-[18px]">
        <Select
          label="Currency"
          value={settings.currencyCode}
          onChange={(c) => actions.updateSettings({ currencyCode: c })}
          options={codes.map((c) => ({ value: c, title: `${currencyName(c)} (${currencySymbol(c)})` }))}
        />

        <div className="mt-1.5 flex flex-col gap-[18px]">
          <Field
            label="Tax name"
            placeholder="e.g. VAT"
            value={taxName}
            onChange={(v) => {
              setTaxName(v);
              actions.updateSettings({ taxName: v.trim() });
            }}
          />
          <Field
            label="Tax rate"
            placeholder="0"
            decimal
            suffix="%"
            value={taxRate}
            onChange={(v) => {
              setTaxRate(v);
              const n = parse(v);
              if (v.trim() === "") actions.updateSettings({ taxRate: 0 });
              else if (n !== null && n >= 0 && n <= 100) actions.updateSettings({ taxRate: n });
            }}
          />
          <HelpText className="-mt-2 px-1">Used by fees with Add tax switched on, and by Tax on hammer fees.</HelpText>
        </div>

        <div className="mt-1.5 flex flex-col gap-1.5">
          <SectionHeading className="px-1">App</SectionHeading>
          <div className={row}>
            <span className="text-[16px] font-semibold">Storage</span>
            <span className="flex items-center gap-2 text-[15px] text-muted">
              {persist === "persistent" ? "Persistent" : persist === "unsupported" ? "Not supported" : "Best effort"}
              {persist === "best-effort" && (
                <Button kind="tint" size="small" onClick={() => void requestPersistence().then(setPersist)}>
                  Keep data
                </Button>
              )}
            </span>
          </div>
          {persist === "best-effort" && (
            <HelpText className="px-1">Your browser may clear data it isn't asked to keep. Installing the app usually keeps it too.</HelpText>
          )}
          {install.canInstall && (
            <Button size="large" full className="mt-3" onClick={install.prompt}>
              Install app
            </Button>
          )}
          <div className={`${row} mt-3`}>
            <span className="text-[16px] font-semibold">Version</span>
            <span className="text-[15px] text-muted">{__APP_VERSION__}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
