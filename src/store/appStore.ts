import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Screen = 'splash' | 'download' | 'welcome' | 'packs' | 'setup' | 'console';

interface AppState {
  screen: Screen;
  go: (screen: Screen) => void;
  // persisté
  firstRunDone: boolean;
  completeFirstRun: () => void;
  /** Recherche et installation automatiques des mises à jour (jamais en préparation ni en match). */
  autoUpdate: boolean;
  setAutoUpdate: (on: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      screen: 'splash',
      go: (screen) => set({ screen }),
      firstRunDone: false,
      completeFirstRun: () => set({ firstRunDone: true }),
      autoUpdate: true,
      setAutoUpdate: (autoUpdate) => set({ autoUpdate }),
    }),
    {
      name: 'impro-app',
      partialize: ({ firstRunDone, autoUpdate }) => ({ firstRunDone, autoUpdate }),
    },
  ),
);
