import { Minus, Plus } from 'lucide-react';

/** Compteur −/+ (points, fautes). `big` = score principal. */
export function Stepper({
  value,
  onInc,
  onDec,
  label,
  big,
}: {
  value: number | string;
  onInc: () => void;
  onDec: () => void;
  label: string;
  big?: boolean;
}) {
  const btn = `grid place-items-center rounded-md border transition active:scale-90 ${big ? 'h-12 w-12' : 'h-9 w-9'}`;
  return (
    <div className="flex items-center gap-3">
      <button
        aria-label={`${label} -1`}
        onClick={onDec}
        className={`${btn} border-line bg-panel hover:border-muted/50`}
      >
        <Minus size={big ? 20 : 16} />
      </button>
      <span className={`min-w-[2ch] text-center font-display ${big ? 'text-7xl' : 'text-2xl'}`}>
        {value}
      </span>
      <button
        aria-label={`${label} +1`}
        onClick={onInc}
        className={`${btn} border-transparent bg-accent text-accent-ink hover:brightness-110`}
      >
        <Plus size={big ? 20 : 16} />
      </button>
    </div>
  );
}
