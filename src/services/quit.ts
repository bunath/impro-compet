import { buildExport, exportFileName } from '@/lib/exportMatch';
import { isTauri } from '@/lib/tauri';
import { useLibraryStore } from '@/store/libraryStore';
import { useMatchStore } from '@/store/matchStore';
import { saveJsonFile } from './files';

/** Exporte le match en cours dans un fichier (boîte de dialogue « Enregistrer sous »). */
export function exportCurrentMatch(): Promise<boolean> {
  const config = useLibraryStore.getState().config;
  const live = useMatchStore.getState().live;
  return saveJsonFile(exportFileName(config), JSON.stringify(buildExport(config, live), null, 2));
}

/** Ferme l'application (y compris la fenêtre spectateur). */
export async function quitApp(): Promise<void> {
  if (!isTauri()) return;
  const { exit } = await import('@tauri-apps/plugin-process');
  await exit(0);
}
