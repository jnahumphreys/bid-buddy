import { useMemo, useState } from "react";
import { Button, ConfirmSheet, EditHeader, Field, GroupedCard, HelpText, Select, Sheet, Switch } from "../components/ui";
import { FEE_TYPES, type Fee, type FeeType } from "../lib/fees";
import { currencySymbol, parse, percent } from "../lib/money";
import { actions, useApp } from "../lib/store";

const valueText = (f: Fee) => (f.type === "fixed" ? f.value.toFixed(2) : f.type === "taxOnHammer" ? "" : String(f.value));

/** 2.3–2.8 New fee / Details sheet. X asks "Discard changes?" if edited; tick saves when valid and changed. */
export function FeeDetailsSheet({ original, onDone }: { original: Fee | null; onDone: () => void }) {
  const { settings } = useApp();
  const [label, setLabel] = useState(original?.label ?? "");
  const [details, setDetails] = useState(original?.details ?? "");
  const [type, setType] = useState<FeeType>(original?.type ?? "percentage");
  const [value, setValue] = useState(original ? valueText(original) : "");
  const [addTax, setAddTax] = useState(original?.addTax ?? false);
  const [optional, setOptional] = useState(original?.isOptional ?? false);
  const [confirm, setConfirm] = useState<"discard" | "delete" | null>(null);

  const draft = useMemo<Fee | null>(() => {
    const l = label.trim();
    if (!l) return null;
    const base: Fee = original ?? { id: crypto.randomUUID(), label: l, details: "", type, value: 0, addTax: false, isOptional: false };
    if (type === "taxOnHammer") return { ...base, label: l, details: details.trim(), type, value: 0, addTax: false, isOptional: false };
    const v = parse(value);
    if (v === null || v <= 0) return null;
    return { ...base, label: l, details: details.trim(), type, value: v, addTax, isOptional: optional };
  }, [label, details, type, value, addTax, optional, original]);

  const hasChanges = original
    ? draft === null || JSON.stringify(draft) !== JSON.stringify(original)
    : label !== "" || details !== "" || value !== "" || type !== "percentage" || addTax || optional;
  const canSave = draft !== null && hasChanges;
  const taxName = settings.taxName.trim() || "tax";

  const close = () => (hasChanges ? setConfirm("discard") : onDone());
  const save = () => {
    if (!draft || !canSave) return;
    actions.upsertFee(draft);
    onDone();
  };

  return (
    <>
      <Sheet open onClose={close} label={original ? "Details" : "New fee"} tall>
        <div className="shrink-0 px-5 pt-3">
          <EditHeader title={original ? "Details" : "New fee"} canSave={canSave} onClose={close} onSave={save} />
        </div>
        <form
          className="flex flex-1 flex-col gap-[18px] overflow-y-auto px-5 pt-[18px] pb-[calc(34px+env(safe-area-inset-bottom))]"
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <Field label="Label" placeholder="e.g. Buyer's premium" value={label} onChange={setLabel} autoFocus={!original} />
          <Field label="Description" placeholder="What it covers (optional)" value={details} onChange={setDetails} multiline />
          <Select<FeeType>
            label="Type"
            value={type}
            onChange={setType}
            options={FEE_TYPES.map((t) => ({ value: t.value, title: `${t.title} · ${t.subtitle}` }))}
          />
          {type === "percentage" && <Field label="Rate" placeholder="0" value={value} onChange={setValue} decimal suffix="%" />}
          {type === "fixed" && (
            <Field label="Amount" placeholder="0.00" value={value} onChange={setValue} decimal prefix={currencySymbol(settings.currencyCode)} />
          )}
          {type === "taxOnHammer" ? (
            <HelpText className="px-1">
              Charged at the tax rate in Settings ({percent(settings.taxRate)}) on the hammer price. Always applied.
            </HelpText>
          ) : (
            <GroupedCard>
              <ToggleRow title="Add tax" help={`Adds ${percent(settings.taxRate)} ${taxName}, set in Settings`} on={addTax} onChange={setAddTax} />
              <ToggleRow title="Optional fee" help="Switch it on or off per lot" on={optional} onChange={setOptional} />
            </GroupedCard>
          )}
          {original && (
            <Button kind="destructive" size="large" full className="mt-2" onClick={() => setConfirm("delete")}>
              Delete fee
            </Button>
          )}
          <button type="submit" hidden />
        </form>
      </Sheet>

      <ConfirmSheet
        open={confirm === "discard"}
        title="Discard changes?"
        message={original ? "Your changes to this fee won't be saved." : "This fee won't be saved."}
        confirmTitle="Discard changes"
        cancelTitle="Keep editing"
        onConfirm={onDone}
        onCancel={() => setConfirm(null)}
      />
      <ConfirmSheet
        open={confirm === "delete"}
        title={`Delete ${original?.label ?? "fee"}?`}
        message="It will be removed from the calculator. You can't undo this."
        confirmTitle="Delete fee"
        cancelTitle="Cancel"
        onConfirm={() => {
          if (original) actions.deleteFee(original.id);
          onDone();
        }}
        onCancel={() => setConfirm(null)}
      />
    </>
  );
}

function ToggleRow({ title, help, on, onChange }: { title: string; help: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <div>
        <div className="text-[16px] font-semibold">{title}</div>
        <div className="text-[13px] text-muted">{help}</div>
      </div>
      <Switch label={title} on={on} onChange={onChange} />
    </div>
  );
}
