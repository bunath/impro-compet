import { Download, LogOut, Save } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui';
import { exportCurrentMatch, quitApp } from '@/services/quit';
import { useLibraryStore } from '@/store/libraryStore';
import { useQuitStore } from '@/store/quitStore';

export function QuitDialog() {
  const open = useQuitStore((s) => s.open);
  const setOpen = useQuitStore((s) => s.setOpen);
  const [error, setError] = useState<string | null>(null);
  if (!open) return null;

  const run = async (action: () => Promise<boolean | void>) => {
    try {
      // Si l'utilisateur annule la boîte « Enregistrer sous », on reste dans l'app.
      if ((await action()) === false) return;
      await quitApp();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] grid place-items-center bg-black/60 backdrop-blur-sm"
      onClick={() => setOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="w-[420px] rounded-lg border border-line bg-panel p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-base font-bold tracking-tight">Quitter l’application ?</h2>
        <p className="mt-1 text-muted">
          Enregistre ta configuration ou exporte le match dans un fichier avant de fermer.
        </p>
        <div className="mt-4 flex flex-col gap-2">
          <Button
            variant="primary"
            size="lg"
            icon={<Download size={15} />}
            onClick={() => void run(exportCurrentMatch)}
          >
            Exporter le match (fichier) et quitter
          </Button>
          <Button
            size="lg"
            icon={<Save size={15} />}
            onClick={() => void run(async () => void useLibraryStore.getState().saveLocal())}
          >
            Enregistrer la configuration et quitter
          </Button>
          <Button
            variant="danger"
            size="lg"
            icon={<LogOut size={15} />}
            onClick={() => void run(async () => {})}
          >
            Quitter sans enregistrer
          </Button>
          <Button variant="ghost" size="lg" onClick={() => setOpen(false)}>
            Annuler
          </Button>
        </div>
        {error && <p className="mt-3 text-xs text-danger">{error}</p>}
      </div>
    </div>
  );
}
