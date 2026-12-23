import { useState, type ComponentType } from "react";
import { Banknote, Gear, PlusMinus } from "./components/icons";
import { Calculator } from "./screens/Calculator";
import { ManageFees } from "./screens/ManageFees";
import { Settings } from "./screens/Settings";

type Tab = "calculator" | "fees" | "settings";

const TABS: { tab: Tab; title: string; Icon: ComponentType<{ className?: string }> }[] = [
  { tab: "calculator", title: "Calculator", Icon: PlusMinus },
  { tab: "fees", title: "Manage fees", Icon: Banknote },
  { tab: "settings", title: "Settings", Icon: Gear },
];

export default function App() {
  const [tab, setTab] = useState<Tab>("calculator");
  return (
    <div className="mx-auto flex h-dvh max-w-[480px] flex-col pt-(--top-edge)">
      {/* iOS 26+ blurs the top of installed web apps unless a fixed, opaque, full-width element more than 10px tall sits there. */}
      <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 h-(--top-edge) bg-paper" />
      <main className="min-h-0 flex-1">
        {tab === "calculator" && <Calculator />}
        {tab === "fees" && <ManageFees />}
        {tab === "settings" && <Settings />}
      </main>
      {/* O3 Tab bar: Ink, radius 16, 64 tall; active tab = tint overlay radius 11, 5px inset. */}
      <nav
        aria-label="Main"
        className="mx-5 mb-[max(4px,env(safe-area-inset-bottom))] flex h-16 shrink-0 items-center rounded-tab-bar bg-ink"
      >
        {TABS.map(({ tab: t, title, Icon }) => {
          const on = t === tab;
          return (
            <button
              key={t}
              type="button"
              aria-current={on ? "page" : undefined}
              onClick={() => setTab(t)}
              className={`mx-[5px] flex h-[54px] flex-1 flex-col items-center justify-center gap-0.5 rounded-active-tab text-[11px] ${
                on ? "bg-tint/18 font-bold text-cream" : "font-semibold text-tab-off"
              }`}
            >
              <Icon className="size-[22px]" />
              {title}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
