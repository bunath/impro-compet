import { create } from 'zustand';

interface QuitState {
  open: boolean;
  setOpen: (open: boolean) => void;
}

export const useQuitStore = create<QuitState>((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
}));
