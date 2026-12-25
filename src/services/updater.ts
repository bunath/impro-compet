import { logger } from '@/lib/logger';
import { isTauri } from '@/lib/tauri';
import { useAppStore } from '@/store/appStore';
import { useUpdateStore } from '@/store/updateStore';

/** Build MSIX pour le Microsoft Store : les mises à jour sont gérées par le Store. */
export const MSIX_STORE_BUILD = import.meta.env.VITE_MSIX_STORE_BUILD === '1';

type PendingUpdate = Awaited<ReturnType<typeof import('@tauri-apps/plugin-updater').check>>;
let pending: PendingUpdate = null;

/** Recherche une mise à jour (lancement ou bouton de l'accueil). N'installe rien. */
export async function checkForUpdates(): Promise<void> {
  const ui = useUpdateStore.getState();
  if (!isTauri() || import.meta.env.DEV || MSIX_STORE_BUILD) {
    ui.set({ status: 'unavailable' });
    return;
  }
  ui.set({ status: 'checking', error: null });
  try {
    const { check } = await import('@tauri-apps/plugin-updater');
    pending = await check();
    if (pending) {
      logger.info('updater', `mise à jour ${pending.version} disponible`);
      ui.set({ status: 'available', version: pending.version, notes: pending.body ?? null });
    } else {
      ui.set({ status: 'uptodate', version: null, notes: null });
    }
  } catch (e) {
    logger.warn('updater', 'vérification impossible', String(e));
    ui.set({ status: 'error', error: String(e) });
  }
}

/**
 * Télécharge, installe et redémarre. `auto` = déclenchement automatique : refusé hors de l'écran
 * d'accueil, pour ne jamais redémarrer en pleine préparation ou en plein match.
 */
export async function installUpdate({ auto = false }: { auto?: boolean } = {}): Promise<void> {
  if (!pending) return;
  if (auto && useAppStore.getState().screen !== 'welcome') return;
  const ui = useUpdateStore.getState();
  ui.set({ status: 'downloading', progress: 0 });
  try {
    let total = 0;
    let done = 0;
    await pending.downloadAndInstall((e) => {
      if (e.event === 'Started') total = e.data.contentLength ?? 0;
      if (e.event === 'Progress') {
        done += e.data.chunkLength;
        if (total) ui.set({ progress: done / total });
      }
    });
    ui.set({ status: 'ready', progress: 1 });
    const { relaunch } = await import('@tauri-apps/plugin-process');
    await relaunch();
  } catch (e) {
    logger.error('updater', 'installation échouée', String(e));
    ui.set({ status: 'error', error: String(e) });
  }
}
