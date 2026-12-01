import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { blankConfig } from '@/lib/basePack';
import type { MatchConfig, PackSummary, ResourcePack } from '@/lib/types';

interface LibraryState {
  pack: ResourcePack | null;
  /** Packs déjà téléchargés : utilisables hors-ligne. */
  packCache: Record<string, ResourcePack>;
  /** Dernière liste de packs vue en ligne. */
  packIndex: PackSummary[];
  config: MatchConfig;
  savedConfigs: MatchConfig[];
  setPack: (pack: ResourcePack) => void;
  cachePack: (pack: ResourcePack) => void;
  setPackIndex: (index: PackSummary[]) => void;
  setConfig: (config: MatchConfig) => void;
  patchConfig: (patch: Partial<MatchConfig>) => void;
  saveLocal: () => MatchConfig;
}

export const useLibraryStore = create<LibraryState>()(
  persist(
    (set, get) => ({
      pack: null,
      packCache: {},
      packIndex: [],
      config: blankConfig(),
      savedConfigs: [],
      setPack: (pack) => set((s) => ({ pack, packCache: { ...s.packCache, [pack.id]: pack } })),
      cachePack: (pack) => set((s) => ({ packCache: { ...s.packCache, [pack.id]: pack } })),
      setPackIndex: (packIndex) => set({ packIndex }),
      setConfig: (config) => set({ config }),
      patchConfig: (patch) => set((s) => ({ config: { ...s.config, ...patch } })),
      saveLocal: () => {
        const config = { ...get().config, updatedAt: Date.now() };
        set((s) => ({
          config,
          savedConfigs: [config, ...s.savedConfigs.filter((c) => c.id !== config.id)],
        }));
        return config;
      },
    }),
    { name: 'impro-library' },
  ),
);
