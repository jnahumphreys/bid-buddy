import { useEffect, useId, useRef, useState, type ReactNode, type ButtonHTMLAttributes } from "react";
import { Check, ChevronUpDown, Close } from "./icons";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

// A1 Buttons: 5 styles x 3 sizes. Size sets height / radius / text / padding.
type Kind = "primary" | "secondary" | "tertiary" | "tint" | "destructive" | "danger";
type Size = "small" | "regular" | "large";

const kindClass: Record<Kind, string> = {
  primary: "bg-ink text-cream enabled:active:bg-ink-pressed",
  secondary: "bg-cream text-ink border-[1.5px] border-rule enabled:active:bg-track",
  tertiary: "bg-cream text-ink enabled:active:bg-track",
  tint: "bg-tint text-label enabled:active:bg-tint-pressed",
  destructive: "bg-danger-tint text-danger enabled:active:bg-danger-tint-pressed",
  danger: "bg-danger text-cream enabled:active:bg-danger-pressed",
};
const sizeClass: Record<Size, string> = {
  small: "h-[34px] rounded-small px-[14px] text-[14px] font-bold",
  regular: "h-10 rounded-control px-4 text-[16px] font-bold",
  large: "h-[52px] rounded-large px-5 text-[16px] font-bold",
};

export function Button({
  kind = "primary",
  size = "regular",
  full,
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { kind?: Kind; size?: Size; full?: boolean }) {
  return (
    <button
      type="button"
      {...rest}
      className={cx(
        "inline-flex items-center justify-center gap-2 select-none transition-colors disabled:opacity-35",
        kindClass[kind],
        sizeClass[size],
        full && "w-full",
        className,
      )}
    />
  );
}

/** M3 icon buttons: Primary (ink fill) and Secondary (cream + rule outline), 40px radius 10. */
export function IconButton({
  kind = "secondary",
  label,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { kind?: "primary" | "secondary"; label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...rest}
      className={cx(
        "grid size-10 shrink-0 place-items-center rounded-control transition-colors disabled:opacity-35",
        kind === "primary"
          ? "bg-ink text-cream enabled:active:bg-soft-ink"
          : "bg-cream text-ink border-[1.5px] border-rule enabled:active:bg-track",
      )}
    >
      {children}
    </button>
  );
}

// A2 Switch: 51x31 track r8, knob 23 r4, 4px inset.
export function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={cx("relative h-[31px] w-[51px] shrink-0 rounded-small transition-colors", on ? "bg-ink" : "bg-rule")}
    >
      <span
        className={cx(
          "absolute top-1 left-1 size-[23px] rounded-knob shadow-[0_1px_3px_rgb(30_27_24/0.2)] transition-transform duration-200",
          on ? "translate-x-5 bg-tint" : "bg-cream",
        )}
      />
    </button>
  );
}

// M1 Segmented control: track 12 radius / 4px pad, segment 8 radius.
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; title: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-card bg-track p-1">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={cx(
              "h-9 flex-1 rounded-small text-[15px] transition-colors",
              on ? "bg-ink font-bold text-cream" : "font-semibold text-soft-ink",
            )}
          >
            {o.title}
          </button>
        );
      })}
    </div>
  );
}

export const SectionHeading = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cx("text-[12px] font-bold uppercase tracking-[1.1px] text-muted", className)}>{children}</div>
);

export const HelpText = ({ children, className }: { children: ReactNode; className?: string }) => (
  <p className={cx("text-[13px] leading-[18px] text-muted", className)}>{children}</p>
);

/** Grouped rows: Cream + 1px Input border, radius 9, 14px sides. */
export const GroupedCard = ({ children }: { children: ReactNode }) => (
  <div className="divide-y divide-rule rounded-row border border-input-border bg-cream px-[14px]">{children}</div>
);

export const RowTitle = ({ title, subtitle }: { title: string; subtitle?: string }) => (
  <div className="min-w-0">
    <div className="truncate text-[16px] font-semibold text-ink">{title}</div>
    {subtitle && <div className="truncate text-[13px] text-muted">{subtitle}</div>}
  </div>
);

// M3 Text field: label above, 52px, radius 10, focus outline 1.5px Tab off.
export function Field({
  label,
  value,
  onChange,
  placeholder,
  prefix,
  suffix,
  multiline,
  decimal,
  autoFocus,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  prefix?: string;
  suffix?: string;
  multiline?: boolean;
  decimal?: boolean;
  autoFocus?: boolean;
}) {
  const id = useId();
  const box =
    "flex min-h-[52px] items-center gap-1.5 rounded-control border border-input-border bg-cream px-[14px] focus-within:border-[1.5px] focus-within:border-tab-off";
  const input = "w-full min-w-0 bg-transparent text-[14px] leading-5 text-ink outline-none placeholder:text-muted";
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id}>
        <SectionHeading>{label}</SectionHeading>
      </label>
      <div className={cx(box, multiline && "py-4")}>
        {prefix && <span className="text-[14px] text-muted">{prefix}</span>}
        {multiline ? (
          <textarea
            id={id}
            rows={2}
            value={value}
            placeholder={placeholder}
            onChange={(e) => onChange(e.target.value)}
            className={cx(input, "resize-none")}
          />
        ) : (
          <input
            id={id}
            value={value}
            placeholder={placeholder}
            autoFocus={autoFocus}
            inputMode={decimal ? "decimal" : undefined}
            onChange={(e) => onChange(e.target.value)}
            className={input}
          />
        )}
        {suffix && <span className="text-[14px] text-muted">{suffix}</span>}
      </div>
    </div>
  );
}

// M3 Drop-down (native select, styled as a field).
export function Select<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T;
  onChange: (v: T) => void;
  options: { value: T; title: string }[];
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id}>
        <SectionHeading>{label}</SectionHeading>
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value as T)}
          className="h-[52px] w-full appearance-none rounded-control border border-input-border bg-cream pr-10 pl-[14px] text-[14px] text-ink outline-none focus:border-[1.5px] focus:border-tab-off"
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.title}
            </option>
          ))}
        </select>
        <ChevronUpDown className="pointer-events-none absolute top-1/2 right-[14px] size-4 -translate-y-1/2 text-muted" />
      </div>
    </div>
  );
}

// O4 Sheets: Paper, 20px top corners, scrim. Esc / scrim tap closes.
// The scrim itself is Backdrop, which stays mounted so it can fade out too.
const scrim = "dim-fade pointer-events-none fixed inset-0 bg-scrim opacity-0";

export const Backdrop = () => (
  <>
    <div aria-hidden className={cx(scrim, "z-30 group-has-data-sheet:opacity-100")} />
    <div aria-hidden className={cx(scrim, "z-50 group-has-data-[sheet=stacked]:opacity-100")} />
    {/*
      iOS 26+ blurs the top of installed web apps unless a fixed, opaque, full-width element more than 10px tall sits there.
      It also takes the status bar colour from that element, and fades to a new colour over 100ms by itself.
      So the strip switches colour at once for iOS to pick up, while the cover inside it fades in step with the scrim.
    */}
    <div aria-hidden className="top-edge pointer-events-none fixed inset-x-0 top-0 z-70 h-(--top-edge) bg-(--top-edge-color)">
      <div className="dim-fade h-full bg-(--top-edge-color)" />
    </div>
  </>
);

export function Sheet({
  open,
  onClose,
  children,
  label,
  tall,
  stacked,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  label: string;
  tall?: boolean;
  /** Opens over another sheet, so the page behind is dimmed twice. */
  stacked?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        close.current();
      }
    };
    const el = ref.current;
    el?.addEventListener("keydown", onKey);
    return () => {
      el?.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [open]);

  if (!open) return null;
  return (
    <div data-sheet={stacked ? "stacked" : "base"} className={cx("fixed inset-0 flex items-end justify-center", stacked ? "z-60" : "z-40")}>
      <div className="absolute inset-0" onClick={onClose} />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        className={cx(
          "animate-sheet relative flex w-full max-w-[480px] flex-col rounded-t-sheet bg-paper outline-none",
          tall ? "h-[calc(100dvh-48px)]" : "max-h-[calc(100dvh-48px)]",
        )}
      >
        <div className="mx-auto mt-2 h-[5px] w-9 shrink-0 rounded-full bg-rule" aria-hidden />
        {children}
      </div>
    </div>
  );
}

/** Sheet header B: title centred, Secondary X right (view / toggle sheets). */
export const ViewHeader = ({ title, onClose }: { title: string; onClose: () => void }) => (
  <div className="relative flex h-10 items-center justify-center">
    <h2 className="text-[18px] font-bold text-ink">{title}</h2>
    <div className="absolute right-0">
      <IconButton label="Close" onClick={onClose}>
        <Close className="size-[18px]" />
      </IconButton>
    </div>
  </div>
);

/** Sheet header A: Secondary X left, title centred, Primary tick right (create / edit). */
export const EditHeader = ({
  title,
  canSave,
  onClose,
  onSave,
}: {
  title: string;
  canSave: boolean;
  onClose: () => void;
  onSave: () => void;
}) => (
  <div className="flex h-10 items-center justify-between">
    <IconButton label="Close" onClick={onClose}>
      <Close className="size-[18px]" />
    </IconButton>
    <h2 className="text-[18px] font-bold text-ink">{title}</h2>
    <IconButton kind="primary" label="Save" disabled={!canSave} onClick={onSave}>
      <Check className="size-5" />
    </IconButton>
  </div>
);

/** Confirm sheet: title left, Danger + Secondary large buttons. */
export function ConfirmSheet({
  open,
  title,
  message,
  confirmTitle,
  cancelTitle,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmTitle: string;
  cancelTitle: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Sheet open={open} onClose={onCancel} label={title} stacked>
      <div className="px-5 pt-5 pb-[calc(34px+env(safe-area-inset-bottom))]">
        <h2 className="text-[18px] font-bold text-ink">{title}</h2>
        <p className="mt-1.5 text-[15px] text-soft-ink">{message}</p>
        <Button kind="danger" size="large" full className="mt-[22px]" onClick={onConfirm}>
          {confirmTitle}
        </Button>
        <Button kind="secondary" size="large" full className="mt-2.5" onClick={onCancel}>
          {cancelTitle}
        </Button>
      </div>
    </Sheet>
  );
}

export function useToggle(initial = false) {
  const [v, setV] = useState(initial);
  return [v, () => setV(true), () => setV(false)] as const;
}
