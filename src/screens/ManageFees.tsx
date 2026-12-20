import { useState } from "react";
import { Button, GroupedCard, HelpText, IconButton, SectionHeading } from "../components/ui";
import { Banknote, Chevron, Plus } from "../components/icons";
import { feeSummary, isOptional, type Fee } from "../lib/fees";
import { useApp } from "../lib/store";
import { FeeDetailsSheet } from "./FeeDetails";

/** 2.1 / 2.2 Manage fees: empty state, or two grouped sections (Compulsory, Optional). */
export function ManageFees() {
  const s = useApp();
  const [editing, setEditing] = useState<Fee | null>(null);
  const [creating, setCreating] = useState(false);
  const compulsory = s.fees.filter((f) => !isOptional(f));
  const optional = s.fees.filter(isOptional);

  const section = (title: string, fees: Fee[]) => (
    <div className="mt-[18px] flex flex-col gap-1.5">
      <SectionHeading className="px-1">{title}</SectionHeading>
      <GroupedCard>
        {fees.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setEditing(f)}
            className="flex h-[50px] w-full items-center gap-2 text-left"
          >
            <span className="min-w-0 flex-1 truncate text-[16px] font-semibold">{f.label}</span>
            <span className="text-[15px] text-muted">{feeSummary(f, s.settings)}</span>
            <Chevron className="size-[15px] text-tab-off" />
          </button>
        ))}
      </GroupedCard>
    </div>
  );

  return (
    <div className="h-full overflow-y-auto px-5 pb-6">
      <div className="flex items-center justify-between pt-2.5">
        <h1 className="text-[34px] leading-[41px] font-extrabold tracking-[-0.8px]">Manage fees</h1>
        {s.fees.length > 0 && (
          <IconButton kind="primary" label="New fee" onClick={() => setCreating(true)}>
            <Plus className="size-5" />
          </IconButton>
        )}
      </div>

      {s.fees.length === 0 ? (
        <div className="mt-5 rounded-card border border-input-border bg-cream px-[18px] py-5">
          <div className="grid size-12 place-items-center rounded-control bg-tint text-label">
            <Banknote className="size-6" />
          </div>
          <h2 className="mt-3.5 text-[18px] font-bold">No fees yet</h2>
          <p className="mt-1.5 text-[15px] text-muted">
            Add the fees your auction house charges, like buyer's premium, so the calculator can work out your max bid.
          </p>
          <Button size="large" full className="mt-[18px]" onClick={() => setCreating(true)}>
            Add fee
          </Button>
        </div>
      ) : (
        <>
          {compulsory.length > 0 && section("Compulsory", compulsory)}
          {optional.length > 0 && section("Optional", optional)}
          <HelpText className="mt-3 px-1">Optional fees can be switched on or off per lot on the calculator.</HelpText>
        </>
      )}

      {creating && <FeeDetailsSheet original={null} onDone={() => setCreating(false)} />}
      {editing && <FeeDetailsSheet original={editing} onDone={() => setEditing(null)} />}
    </div>
  );
}
