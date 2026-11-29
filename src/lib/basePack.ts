import type { MatchConfig, ResourcePack } from './types';
import { uid } from './id';

/** Pack embarqué (copie de packs/base.json) : sert au premier lancement hors-ligne. */
const CATEGORIES: [string, string, string][] = [
  [
    'sans-parole',
    'Sans parole',
    'M/C — Bruitages, gromelots et onomatopées autorisés, mais pas de paroles distinctes.',
  ],
  ['silencieuse', 'Silencieuse', 'C — Aucun bruit volontaire dans l’aire de jeu.'],
  ['chantee', 'Chantée', 'M/C — Toutes les paroles doivent être chantées.'],
  [
    'avec-accessoire',
    'Avec accessoire',
    'C — L’arbitre montre un accessoire dont les joueurs détournent la fonction initiale.',
  ],
  [
    'poursuite',
    'Poursuite',
    'M/C — Une équipe improvise, l’arbitre siffle, les joueurs se figent et l’autre équipe reprend là où elle s’était arrêtée.',
  ],
  [
    'fusillade',
    'Fusillade',
    'M/C — Les joueurs improvisent à tour de rôle 30 secondes sur un thème, sans temps de réflexion.',
  ],
  [
    'zapping',
    'Zapping',
    'M — Au signal « zapping », les joueurs s’immobilisent et une nouvelle improvisation démarre depuis cette position.',
  ],
  [
    'alphabet',
    'Alphabet',
    'M — La 1re phrase commence par « A », la suivante par « B », et ainsi de suite jusqu’à « Z ».',
  ],
  ['immobile', 'Immobile', 'C — Les joueurs ne bougent pas du début à la fin de l’improvisation.'],
  [
    'seulement-les-coaches',
    'Seulement les coaches',
    'M — Seuls les coaches jouent cette improvisation.',
  ],
  [
    'degressive',
    'Dégressive (Tourbillon du temps)',
    'M/C — La même improvisation sur une durée de plus en plus courte (ex. 2’, 1’, 30’’, 15’’).',
  ],
  [
    'amplifiee',
    'Amplifiée (Exagérée)',
    'M/C — La même improvisation jouée de plus en plus exagérément, sur la même durée.',
  ],
  [
    'doublee',
    'Doublée',
    'M/C — Des joueurs en réserve font tous les sons et les paroles des joueurs visibles.',
  ],
  [
    'humeur',
    'Humeur',
    'M — Des zones d’humeur sont définies : le personnage adapte son humeur à la zone où il se trouve.',
  ],
  [
    'intervention-arbitre',
    'Intervention de l’arbitre',
    'M — L’arbitre modifie à volonté n’importe quel élément de l’improvisation en cours.',
  ],
  [
    'chaines-tele',
    'Chaînes de télévision',
    'M — Des binômes mixtes jouent des programmes télé ; l’arbitre zappe d’une chaîne à l’autre.',
  ],
  ['rimee', 'Rimée', 'M/C — Toutes les paroles doivent rimer.'],
  [
    'en-verite',
    'En vérité',
    'M/C — Un événement historique connu est réinterprété : la version que personne n’a retenue.',
  ],
  [
    'croisee',
    'Croisée',
    'M — Au coup de sifflet, les joueurs échangent places et personnages avec l’autre équipe.',
  ],
  [
    'deja-vu',
    'Déjà vu',
    'M — Une même improvisation est rejouée avec une nouvelle catégorie à chaque fois.',
  ],
  [
    'sans-limite',
    'Sans limite',
    'M/C — Les joueurs ne sont plus cantonnés à la patinoire comme aire de jeu.',
  ],
  [
    'dramatique',
    'Dramatique',
    'M/C — Moins de caricature, plus de sincérité et de simplicité dans les personnages et l’histoire.',
  ],
  ['a-la-maniere-de', 'À la manière de…', 'M/C — À la manière d’un auteur ou d’un style.'],
];
const TIMES: [number, string][] = [
  [20, '0:20 caucus'],
  [30, '0:30'],
  [45, '0:45'],
  [60, '1:00'],
  [90, '1:30'],
  [120, '2:00'],
  [180, '3:00'],
  [300, '5:00'],
  [600, '10:00'],
];
const MESSAGES: [string, number][] = [
  ['Vote du public : sortez les cartons !', 10],
  ['Caucus : 20 secondes', 20],
  ['Merci au public !', 5],
  ['Pause technique', 10],
  ['Changement de joueurs', 8],
];

export const BASE_PACK: ResourcePack = {
  id: 'base',
  name: 'Pack de base',
  version: 2,
  description:
    'Catégories du bréviaire du match d’improvisation (LIDY), temps et messages classiques.',
  categories: CATEGORIES.map(([id, name, description]) => ({
    id: `base-${id}`,
    name,
    description,
    origin: 'pack' as const,
  })),
  timePresets: TIMES.map(([seconds, label]) => ({ id: `base-t${seconds}`, label, seconds })),
  messagePresets: MESSAGES.map(([text, seconds], k) => ({ id: `base-m${k}`, text, seconds })),
};

export function blankConfig(): MatchConfig {
  return {
    id: uid(),
    name: 'Nouveau match',
    packId: null,
    teams: [
      { id: uid(), name: 'Équipe A', color: '#ff5d73' },
      { id: uid(), name: 'Équipe B', color: '#3ea6ff' },
    ],
    categories: [],
    allowNoCategory: true,
    timePresets: [],
    halftimeSeconds: 15 * 60,
    messagePresets: [],
    updatedAt: Date.now(),
  };
}

export function configFromPack(pack: ResourcePack): MatchConfig {
  return {
    ...blankConfig(),
    packId: pack.id,
    categories: pack.categories,
    timePresets: pack.timePresets,
    messagePresets: pack.messagePresets,
  };
}
