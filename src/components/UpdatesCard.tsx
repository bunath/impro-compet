import { Download, FileText, RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ReleaseNotesDialog } from '@/components/ReleaseNotesDialog';
import { Button, Card, ProgressBar, Toggle } from '@/components/ui';
import { APP_VERSION } from '@/lib/config';
import { checkForUpdates, installUpdate, MSIX_STORE_BUILD } from '@/services/updater';
import { useAppStore } from '@/store/appStore';
import { useUpdateStore, type UpdateStatus } from '@/store/updateStore';

const LABELS: Record<UpdateStatus, { text: (v: string | null) => string; className: string }> = {
  idle: { text: () => 'Pas encore vérifié', className: 'text-muted' },
  checking: { text: () => 'Recherche en cours…', className: 'text-muted' },
  uptodate: { text: () => 'Vous utilisez la dernière version ✓', className: 'text-ok' },
  available: { text: (v) => `Version ${v} disponible`, className: 'text-accent' },
  downloading: { text: () => 'Téléchargement de la mise à jour…', className: 'text-accent' },
  ready: { text: () => 'Redémarrage…', className: 'text-accent' },
  error: { text: () => 'Vérification impossible (hors-ligne ?)', className: 'text-danger' },
  unavailable: {
    text: () =>
      MSIX_STORE_BUILD
        ? 'Mises à jour gérées par le Microsoft Store'
        : 'Indisponible en mode développement',
    className: 'text-muted',
  },
};

/**
 * Mises à jour de l'application, uniquement sur l'accueil. L'installation automatique (désactivable)
 * ne se déclenche que tant que cet écran est affiché : jamais pendant une préparation ou un match.
 */
export function UpdatesCard() {
  const { status, version, progress, error } = useUpdateStore();
  const autoUpdate = useAppStore((s) => s.autoUpdate);
  const [notesOpen, setNotesOpen] = useState(false);

  useEffect(() => {
    if (autoUpdate && status === 'available') void installUpdate({ auto: true });
  }, [autoUpdate, status]);

  const busy = status === 'checking' || status === 'downloading' || status === 'ready';
  const label = LABELS[status];

  return (
    <Card
      title="Mises à jour"
      action={
        MSIX_STORE_BUILD ? undefined : (
          <Toggle
            checked={autoUpdate}
            onChange={(on) => {
              useAppStore.getState().setAutoUpdate(on);
              if (on && status !== 'available' && !busy) void checkForUpdates();
            }}
            label="Automatiques"
          />
        )
      }
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold">Version installée : {APP_VERSION}</p>
          <p
            className={`text-xs ${label.className}`}
            title={status === 'error' ? (error ?? undefined) : undefined}
          >
            {label.text(version)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" icon={<FileText size={13} />} onClick={() => setNotesOpen(true)}>
            Notes de version
          </Button>
          {status === 'available' ? (
            <Button
              size="sm"
              variant="primary"
              icon={<Download size={13} />}
              onClick={() => void installUpdate()}
            >
              Installer et redémarrer
            </Button>
          ) : (
            <Button
              size="sm"
              icon={<RefreshCw size={13} className={status === 'checking' ? 'animate-spin' : ''} />}
              disabled={busy || status === 'unavailable'}
              onClick={() => void checkForUpdates()}
            >
              Rechercher
            </Button>
          )}
        </div>
      </div>
      {status === 'downloading' && (
        <div className="mt-3">
          <ProgressBar value={progress} />
        </div>
      )}
      <p className="mt-3 text-[11px] text-muted">
        {MSIX_STORE_BUILD
          ? 'Les mises à jour sont gérées par le Microsoft Store.'
          : autoUpdate
            ? 'Les mises à jour s’installent seules sur cet écran, jamais pendant une préparation ou un match.'
            : 'Mises à jour automatiques désactivées : installation uniquement sur demande.'}
      </p>
      <ReleaseNotesDialog open={notesOpen} onClose={() => setNotesOpen(false)} />
    </Card>
  );
}
