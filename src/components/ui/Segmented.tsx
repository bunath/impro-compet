/** Choix exclusif en pastilles accolées ; recliquer sur l'option active la désélectionne. */
export function Segmented<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label?: string;
  options: { value: T; label: string; color?: string }[];
  value: T | null;
  onChange: (value: T | null) => void;
}) {
  return (
    <div>
      {label && <span className="mb-1 block text-[11px] font-medium text-muted">{label}</span>}
      <div className="inline-flex rounded-md border border-line bg-panel-2 p-0.5">
        {options.map((o) => {
          const active = o.value === value;
          return (
            <button
              key={o.value}
              type="button"
              onClick={() => onChange(active ? null : o.value)}
              className={`inline-flex h-7 items-center gap-1.5 rounded px-3 text-xs font-medium transition ${
                active ? 'bg-accent text-accent-ink' : 'text-muted hover:text-ink'
              }`}
            >
              {o.color && <span className="h-2 w-2 rounded-full" style={{ background: o.color }} />}
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
