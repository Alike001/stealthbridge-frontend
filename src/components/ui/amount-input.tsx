/** Amount with its asset, in tabular figures; parsing stays with the caller (exact decimal strings). */
export function AmountInput({ id, value, onChange, asset, invalid, describedBy }: { id: string; value: string; onChange: (v: string) => void; asset: string; invalid?: boolean; describedBy?: string }) {
  return (
    <div className="relative">
      <input id={id} className="sb-input sb-amount !min-h-16 !pr-20 font-display !text-[28px]" inputMode="decimal" autoComplete="off" placeholder="0.00"
        value={value} onChange={(e) => onChange(e.target.value.replace(/[^0-9.]/g, ""))} aria-invalid={invalid || undefined} aria-describedby={describedBy} />
      <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[15px] font-semibold text-ink-2">{asset}</span>
    </div>
  );
}
