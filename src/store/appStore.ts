import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Screen = 'splash' | 'download' | 'welcome' | 'packs' | 'setup' | 'console';

interface AppState {
  screen: Screen;
  go: (screen: Screen) => void;
  // persisté
  firstRunDone: boolean;
  completeFirstRun: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      screen: 'splash',
      go: (screen) => set({ screen }),
      firstRunDone: false,
      completeFirstRun: () => set({ firstRunDone: true }),
    }),
    { name: 'impro-app', partialize: ({ firstRunDone }) => ({ firstRunDone }) },
  ),
);
