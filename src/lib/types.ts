export type Id = string;

export interface Team {
  id: Id;
  name: string;
  color: string;
  /** Logo optionnel (image PNG en data URL, ≤ 256 px). */
  logo?: string;
}
export interface Category {
  id: Id;
  name: string;
  description?: string;
  origin: 'pack' | 'custom';
}
export interface TimePreset {
  id: Id;
  label: string;
  seconds: number;
}
export interface MessagePreset {
  id: Id;
  text: string;
  seconds: number;
}

/** Pack de ressources hébergé dans le repo (ou embarqué hors-ligne). */
export interface ResourcePack {
  id: Id;
  name: string;
  version: number;
  description: string;
  categories: Category[];
  timePresets: TimePreset[];
  messagePresets: MessagePreset[];
}

/** Configuration préparée avant le match. Les catégories sont copiées : fonctionne hors-ligne. */
export interface MatchConfig {
  id: Id;
  name: string;
  packId: Id | null;
  teams: [Team, Team];
  categories: Category[];
  allowNoCategory: boolean;
  timePresets: TimePreset[];
  halftimeSeconds: number;
  messagePresets: MessagePreset[];
  /** Option : carte d'improvisation affichée au public quand une catégorie est choisie. */
  improCard: boolean;
  updatedAt: number;
}

/** Chrono : `startedAt` = horodatage de démarrage, null si en pause. */
export interface Clock {
  remainingMs: number;
  startedAt: number | null;
}
export interface HalftimeClock extends Clock {
  active: boolean;
  durationMs: number;
}
export interface LiveTeam {
  name: string;
  color: string;
  logo?: string;
  score: number;
  fouls: number;
}
export interface LiveMessage {
  text: string;
  endsAt: number;
}

export type ImproNature = 'comparee' | 'mixte';

/** Informations de l'improvisation en cours (carte affichée au public). */
export interface ImproInfo {
  nature: ImproNature | null;
  /** En comparée : équipe qui commence (en mixte, les deux équipes jouent ensemble). */
  startingTeam: 0 | 1 | null;
  title: string;
  players: number | null;
  /** Durée annoncée (secondes), mémorisée quand un pré-réglage de temps est choisi. */
  durationSeconds: number | null;
}

/** État temps réel partagé entre la régie et la vue spectateur. */
export interface LiveState {
  teams: [LiveTeam, LiveTeam];
  category: string | null;
  timerEnabled: boolean;
  timer: Clock;
  halftime: HalftimeClock;
  message: LiveMessage | null;
  surprise: boolean;
  /** Libellé du chrono (ex. « Caucus »). */
  timerLabel: string | null;
  impro: ImproInfo;
  cardEnabled: boolean;
  cardVisible: boolean;
  matchName: string;
  /** Déclenche l'intro « c'est parti » côté public. */
  intro: { startedAt: number } | null;
}

/** Résumé d'un pack (liste des packs en ligne). */
export interface PackSummary {
  id: string;
  name: string;
  description: string;
  version: number;
}

export interface MatchExport {
  version: 1;
  exportedAt: string;
  config: MatchConfig;
  live: LiveState;
}
