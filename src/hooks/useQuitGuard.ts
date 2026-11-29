import { useEffect } from 'react';
import { isTauri } from '@/lib/tauri';
import { useAppStore } from '@/store/appStore';
import { useQuitStore } from '@/store/quitStore';

/** Intercepte la fermeture de la fenêtre principale pour proposer d'enregistrer / exporter. */
export function useQuitGuard() {
  useEffect(() => {
    if (!isTauri()) return;
    let unlisten: (() => void) | undefined;
    let disposed = false;
    void import('@tauri-apps/api/window').then(async ({ getCurrentWindow }) => {
      const off = await getCurrentWindow().onCloseRequested((event) => {
        const { screen } = useAppStore.getState();
        // Rien à sauvegarder sur le splash, l'accueil, le téléchargement ou la liste des packs.
        if (screen === 'setup' || screen === 'console') {
          event.preventDefault();
          useQuitStore.getState().setOpen(true);
        }
      });
      if (disposed) off();
      else unlisten = off;
    });
    return () => {
      disposed = true;
      unlisten?.();
    };
  }, []);
}
