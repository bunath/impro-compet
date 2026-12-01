import { create } from 'zustand';

export type UpdateStatus =
  | 'idle'
  | 'checking'
  | 'uptodate'
  | 'available'
  | 'downloading'
  | 'ready'
  | 'error'
  | 'unavailable';

interface UpdateState {
  status: UpdateStatus;
  version: string | null;
  /** Notes de la mise à jour disponible (texte de la release GitHub). */
  notes: string | null;
  progress: number;
  error: string | null;
  set: (patch: Partial<Omit<UpdateState, 'set'>>) => void;
}

export const useUpdateStore = create<UpdateState>((set) => ({
  status: 'idle',
  version: null,
  notes: null,
  progress: 0,
  error: null,
  set: (patch) => set(patch),
}));
