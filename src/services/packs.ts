import { PACKS_BASE_URL } from '@/lib/config';
import { logger } from '@/lib/logger';
import { isTauri } from '@/lib/tauri';
import type { ResourcePack } from '@/lib/types';
import { useLibraryStore } from '@/store/libraryStore';

export interface PackSummary {
  id: string;
  name: string;
  description: string;
  version: number;
}

async function get(file: string): Promise<Response> {
  const url = `${PACKS_BASE_URL}/${file}`;
  logger.debug('packs', `GET ${url}`);
  let res: Response;
  if (isTauri()) {
    const { fetch } = await import('@tauri-apps/plugin-http');
    res = await fetch(url);
  } else {
    res = await window.fetch(url);
  }
  if (!res.ok) throw new Error(`Téléchargement impossible (${res.status})`);
  return res;
}

export async function listPacks(): Promise<PackSummary[]> {
  return (await get('index.json')).json() as Promise<PackSummary[]>;
}

/** Télécharge un pack avec progression (0..1). */
export async function downloadPack(id: string, onProgress: (ratio: number) => void) {
  const res = await get(`${id}.json`);
  const total = Number(res.headers.get('content-length')) || 0;
  if (!res.body) {
    onProgress(1);
    return (await res.json()) as ResourcePack;
  }
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let received = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    received += value.length;
    onProgress(total ? Math.min(1, received / total) : 0.5);
  }
  onProgress(1);
  return JSON.parse(await new Blob(chunks as BlobPart[]).text()) as ResourcePack;
}

/** À chaque lancement : met à jour le pack de base en silence s'il a une version plus récente. */
export async function refreshBasePack(): Promise<void> {
  try {
    const remote = (await listPacks()).find((p) => p.id === 'base');
    const local = useLibraryStore.getState().pack;
    if (!remote || (local && (local.id !== 'base' || local.version >= remote.version))) return;
    useLibraryStore.getState().setPack(await downloadPack('base', () => {}));
    logger.info('packs', `pack de base mis à jour (v${remote.version})`);
  } catch (e) {
    logger.debug('packs', 'mise à jour du pack ignorée (hors-ligne ?)', String(e));
  }
}
