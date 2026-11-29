import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { blankConfig } from '@/lib/basePack';
import type { MatchConfig, ResourcePack } from '@/lib/types';

interface LibraryState {
  pack: ResourcePack | null;
  config: MatchConfig;
  savedConfigs: MatchConfig[];
  setPack: (pack: ResourcePack) => void;
  setConfig: (config: MatchConfig) => void;
  patchConfig: (patch: Partial<MatchConfig>) => void;
  saveLocal: () => MatchConfig;
}

export const useLibraryStore = create<LibraryState>()(
  persist(
    (set, get) => ({
      pack: null,
      config: blankConfig(),
      savedConfigs: [],
      setPack: (pack) => set({ pack }),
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
