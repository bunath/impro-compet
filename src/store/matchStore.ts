import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { addToClock, pauseClock, setClock, startClock } from '@/lib/clock';
import { CAUCUS_SECONDS, changeFouls, changeScore, type TeamIndex } from '@/lib/match';
import type { ImproInfo, ImproNature, LiveState, MatchConfig } from '@/lib/types';

const CAUCUS_LABEL = 'Caucus';

const emptyImpro = (): ImproInfo => ({
  nature: null,
  startingTeam: null,
  title: '',
  players: null,
  durationSeconds: null,
});

export const initialLive = (config?: MatchConfig): LiveState => ({
  teams: [
    {
      name: config?.teams[0].name ?? 'Équipe A',
      color: config?.teams[0].color ?? '#ff5d73',
      logo: config?.teams[0].logo,
      score: 0,
      fouls: 0,
    },
    {
      name: config?.teams[1].name ?? 'Équipe B',
      color: config?.teams[1].color ?? '#3ea6ff',
      logo: config?.teams[1].logo,
      score: 0,
      fouls: 0,
    },
  ],
  category: null,
  timerEnabled: true,
  timer: { remainingMs: 0, startedAt: null },
  halftime: {
    remainingMs: (config?.halftimeSeconds ?? 900) * 1000,
    durationMs: (config?.halftimeSeconds ?? 900) * 1000,
    startedAt: null,
    active: false,
  },
  message: null,
  surprise: false,
  timerLabel: null,
  impro: emptyImpro(),
  cardEnabled: config?.improCard ?? true,
  cardVisible: false,
  matchName: config?.name ?? 'Match d’improvisation',
  intro: null,
});

interface MatchState {
  live: LiveState;
  loadConfig: (config: MatchConfig) => void;
  setTeamName: (i: TeamIndex, name: string) => void;
  addPoint: (i: TeamIndex, delta: 1 | -1) => void;
  addFoul: (i: TeamIndex, delta: 1 | -1) => void;
  selectCategory: (name: string | null) => void;
  toggleTimerEnabled: () => void;
  toggleTimerRun: () => void;
  addTime: (seconds: number) => void;
  setTimer: (seconds: number) => void;
  startCaucus: () => void;
  setHalftimeDuration: (seconds: number) => void;
  toggleHalftime: () => void;
  stopHalftime: () => void;
  showMessage: (text: string, seconds: number) => void;
  clearMessage: () => void;
  toggleSurprise: () => void;
  setNature: (nature: ImproNature | null) => void;
  setStartingTeam: (team: 0 | 1 | null) => void;
  setImproTitle: (title: string) => void;
  setPlayers: (players: number | null) => void;
  toggleCardEnabled: () => void;
  setCardVisible: (visible: boolean) => void;
  launchIntro: () => void;
  stopClocksIfElapsed: (now: number) => void;
}

export const useMatchStore = create<MatchState>()(
  persist(
    (set) => {
      const patch = (fn: (l: LiveState) => Partial<LiveState>) =>
        set((s) => ({ live: { ...s.live, ...fn(s.live) } }));
      const patchImpro = (p: Partial<ImproInfo>) => patch((l) => ({ impro: { ...l.impro, ...p } }));
      return {
        live: initialLive(),
        loadConfig: (config) => set({ live: initialLive(config) }),
        setTeamName: (i, name) =>
          patch((l) => ({
            teams: l.teams.map((t, k) => (k === i ? { ...t, name } : t)) as LiveState['teams'],
          })),
        addPoint: (i, d) => patch((l) => ({ teams: changeScore(l.teams, i, d) })),
        addFoul: (i, d) => patch((l) => ({ teams: changeFouls(l.teams, i, d) })),
        // Choisir une catégorie affiche la carte d'improvisation jusqu'au lancement du chrono.
        selectCategory: (category) => patch(() => ({ category, cardVisible: category !== null })),
        toggleTimerEnabled: () =>
          patch((l) => ({
            timerEnabled: !l.timerEnabled,
            timer: pauseClock(l.timer, Date.now()),
          })),
        toggleTimerRun: () =>
          patch((l) => {
            const now = Date.now();
            if (l.timer.startedAt !== null) return { timer: pauseClock(l.timer, now) };
            const started = startClock(l.timer, now);
            if (started === l.timer) return {};
            // Le chrono d'improvisation (pas le caucus) fait disparaître la carte.
            return l.timerLabel === CAUCUS_LABEL
              ? { timer: started }
              : { timer: started, cardVisible: false };
          }),
        addTime: (seconds) =>
          patch((l) => ({ timer: addToClock(l.timer, seconds * 1000, Date.now()) })),
        setTimer: (seconds) =>
          patch((l) => ({
            timer: setClock(l.timer, seconds * 1000),
            timerLabel: null,
            impro: { ...l.impro, durationSeconds: seconds },
          })),
        startCaucus: () =>
          patch((l) => ({
            timerEnabled: true,
            timer: startClock(setClock(l.timer, CAUCUS_SECONDS * 1000), Date.now()),
            timerLabel: CAUCUS_LABEL,
          })),
        setHalftimeDuration: (seconds) =>
          patch((l) => ({
            halftime: {
              ...setClock(l.halftime, seconds * 1000),
              durationMs: seconds * 1000,
              active: false,
            },
          })),
        toggleHalftime: () =>
          patch((l) => {
            const now = Date.now();
            const h = l.halftime;
            if (h.startedAt !== null) return { halftime: pauseClock(h, now) };
            const fresh = h.remainingMs <= 0 ? setClock(h, h.durationMs) : h;
            return { halftime: { ...startClock(fresh, now), active: true } };
          }),
        stopHalftime: () =>
          patch((l) => ({
            halftime: { ...setClock(l.halftime, l.halftime.durationMs), active: false },
          })),
        showMessage: (text, seconds) =>
          patch(() => ({ message: { text, endsAt: Date.now() + seconds * 1000 } })),
        clearMessage: () => patch(() => ({ message: null })),
        toggleSurprise: () => patch((l) => ({ surprise: !l.surprise })),
        setNature: (nature) =>
          patchImpro({ nature, ...(nature !== 'comparee' ? { startingTeam: null } : {}) }),
        setStartingTeam: (startingTeam) => patchImpro({ startingTeam }),
        setImproTitle: (title) => patchImpro({ title }),
        setPlayers: (players) => patchImpro({ players }),
        toggleCardEnabled: () => patch((l) => ({ cardEnabled: !l.cardEnabled })),
        setCardVisible: (cardVisible) => patch(() => ({ cardVisible })),
        launchIntro: () => patch(() => ({ intro: { startedAt: Date.now() } })),
        stopClocksIfElapsed: (now) =>
          set((s) => {
            const { timer, halftime } = s.live;
            const timerDone =
              timer.startedAt !== null && now - timer.startedAt >= timer.remainingMs;
            const halfDone =
              halftime.startedAt !== null && now - halftime.startedAt >= halftime.remainingMs;
            if (!timerDone && !halfDone) return s;
            return {
              live: {
                ...s.live,
                timer: timerDone ? pauseClock(timer, now) : timer,
                halftime: halfDone ? pauseClock(halftime, now) : halftime,
              },
            };
          }),
      };
    },
    {
      name: 'impro-live',
      // Reprise après crash : chronos en pause, intro non rejouée, champs ajoutés par les mises à jour complétés.
      merge: (persisted, current) => {
        const live = (persisted as Partial<MatchState> | undefined)?.live;
        if (!live) return current;
        const base = initialLive();
        return {
          ...current,
          live: {
            ...base,
            ...live,
            impro: { ...base.impro, ...live.impro },
            timer: { ...live.timer, startedAt: null },
            halftime: { ...live.halftime, startedAt: null },
            intro: null,
          },
        };
      },
      partialize: (s) => ({ live: s.live }) as MatchState,
    },
  ),
);
