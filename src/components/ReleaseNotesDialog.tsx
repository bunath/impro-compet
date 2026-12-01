import { useState } from 'react';
import { Markdown } from '@/components/Markdown';
import { Button } from '@/components/ui';
import { APP_VERSION } from '@/lib/config';
import { RELEASE_NOTES } from '@/lib/releaseNotes';
import { compareVersions } from '@/lib/version';
import { useUpdateStore } from '@/store/updateStore';

interface Entry {
  version: string;
  body: string;
  tag?: string;
}

/** Notes de version : celles de la mise à jour disponible (texte de la release) + celles embarquées dans l'app. */
export function ReleaseNotesDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const update = useUpdateStore();
  const [picked, setPicked] = useState<string | null>(null);
  if (!open) return null;

  const entries: Entry[] = RELEASE_NOTES.map((n) => ({
    ...n,
    tag: n.version === APP_VERSION ? 'installée' : undefined,
  }));
  if (
    update.status === 'available' &&
    update.version &&
    !entries.some((e) => e.version === update.version)
  ) {
    entries.push({
      version: update.version,
      body: update.notes ?? 'Aucune note fournie pour cette version.',
      tag: 'nouvelle',
    });
    entries.sort((a, b) => compareVersions(b.version, a.version));
  }
  const current =
    entries.find((e) => e.version === picked) ??
    entries.find((e) => e.tag === 'nouvelle') ??
    entries.find((e) => e.version === APP_VERSION) ??
    entries[0];

  return (
    <div
      className="fixed inset-0 z-[100] grid place-items-center bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="flex max-h-[85vh] w-[680px] max-w-[92vw] flex-col rounded-lg border border-line bg-panel p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-base font-bold tracking-tight">Notes de version</h2>
        {entries.length === 0 ? (
          <p className="mt-3 text-muted">Aucune note de version disponible.</p>
        ) : (
          <>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {entries.map((e) => (
                <Button
                  key={e.version}
                  size="sm"
                  active={e.version === current?.version}
                  onClick={() => setPicked(e.version)}
                >
                  v{e.version}
                  {e.tag && <span className="text-[10px] opacity-70">· {e.tag}</span>}
                </Button>
              ))}
            </div>
            <div className="mt-4 min-h-0 flex-1 overflow-y-auto pr-2">
              {current && <Markdown text={current.body} />}
            </div>
          </>
        )}
        <div className="mt-4 flex justify-end">
          <Button onClick={onClose}>Fermer</Button>
        </div>
      </div>
    </div>
  );
}
