import { CloudOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button, Card, ProgressBar } from '@/components/ui';
import { BASE_PACK, configFromPack } from '@/lib/basePack';
import type { PackSummary, ResourcePack } from '@/lib/types';
import { downloadPack, listPacks } from '@/services/packs';
import { useAppStore } from '@/store/appStore';
import { useLibraryStore } from '@/store/libraryStore';

type Status = 'ready' | 'update' | 'new';

const BADGES: Record<Status, { text: (v: number) => string; className: string }> = {
  ready: { text: () => 'Téléchargé · disponible hors-ligne', className: 'text-ok' },
  update: { text: (v) => `Mise à jour disponible (v${v})`, className: 'text-accent' },
  new: {
    text: () => 'Première fois : téléchargement requis (connexion Internet)',
    className: 'text-muted',
  },
};

export function PacksPage() {
  const cache = useLibraryStore((s) => s.packCache);
  const cachedIndex = useLibraryStore((s) => s.packIndex);
  const [online, setOnline] = useState<PackSummary[] | null>(null);
  const [offline, setOffline] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<{ id: string; ratio: number } | null>(null);

  useEffect(() => {
    listPacks()
      .then(setOnline)
      .catch(() => setOffline(true));
  }, []);

  const fallback: PackSummary[] = cachedIndex.length
    ? cachedIndex
    : [
        {
          id: BASE_PACK.id,
          name: BASE_PACK.name,
          description: BASE_PACK.description,
          version: BASE_PACK.version,
        },
      ];
  const list = online ?? (offline ? fallback : null);

  const localOf = (id: string): ResourcePack | undefined =>
    cache[id] ?? (id === 'base' ? BASE_PACK : undefined);
  const statusOf = (p: PackSummary): Status => {
    const local = localOf(p.id);
    if (!local) return 'new';
    return online && p.version > local.version ? 'update' : 'ready';
  };

  const pick = async (p: PackSummary) => {
    setError(null);
    try {
      const status = statusOf(p);
      const pack =
        status === 'ready'
          ? localOf(p.id)!
          : await downloadPack(p.id, (ratio) => setProgress({ id: p.id, ratio }));
      useLibraryStore.getState().setPack(pack);
      useLibraryStore.getState().setConfig(configFromPack(pack));
      useAppStore.getState().go('setup');
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setProgress(null);
    }
  };

  return (
    <div className="mx-auto flex h-full max-w-2xl flex-col justify-center gap-4 p-8">
      <h1 className="text-xl font-bold tracking-tight">Packs de ressources</h1>
      {offline && (
        <p className="flex items-center gap-2 rounded-md border border-line bg-panel px-3 py-2 text-xs text-muted">
          <CloudOff size={14} className="shrink-0 text-accent" />
          Hors-ligne : seuls les packs déjà téléchargés sont disponibles.
        </p>
      )}
      {error && <p className="text-xs text-danger">{error}</p>}
      {list === null && <p className="text-muted">Chargement…</p>}
      <div className="space-y-2.5">
        {(list ?? []).map((p) => {
          const status = statusOf(p);
          const badge = BADGES[status];
          return (
            <Card key={p.id}>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold">
                    {p.name} <span className="text-xs font-normal text-muted">v{p.version}</span>
                  </p>
                  <p className="text-xs text-muted">{p.description}</p>
                  <p className={`mt-1 text-[11px] font-medium ${badge.className}`}>
                    {badge.text(p.version)}
                  </p>
                </div>
                <Button
                  variant="primary"
                  disabled={progress !== null || (offline && status !== 'ready')}
                  onClick={() => void pick(p)}
                >
                  {status === 'ready'
                    ? 'Choisir'
                    : status === 'update'
                      ? 'Mettre à jour'
                      : 'Télécharger'}
                </Button>
              </div>
              {progress?.id === p.id && (
                <div className="mt-3">
                  <ProgressBar value={progress.ratio} />
                </div>
              )}
            </Card>
          );
        })}
      </div>
      <div>
        <Button variant="ghost" onClick={() => useAppStore.getState().go('welcome')}>
          ← Retour
        </Button>
      </div>
    </div>
  );
}
