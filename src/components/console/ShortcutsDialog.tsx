import { Button } from '@/components/ui';
import { SHORTCUTS } from '@/hooks/useHotkeys';

export function ShortcutsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[100] grid place-items-center bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="w-[480px] rounded-lg border border-line bg-panel p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-base font-bold tracking-tight">Raccourcis clavier</h2>
        <dl className="mt-3 divide-y divide-line">
          {SHORTCUTS.map((s) => (
            <div key={s.keys} className="flex items-center justify-between gap-6 py-1.5">
              <dt className="text-muted">{s.label}</dt>
              <dd>
                <kbd className="rounded border border-line bg-panel-2 px-2 py-0.5 font-mono text-xs">
                  {s.keys}
                </kbd>
              </dd>
            </div>
          ))}
        </dl>
        <div className="mt-4 flex justify-end">
          <Button onClick={onClose}>Fermer</Button>
        </div>
      </div>
    </div>
  );
}
