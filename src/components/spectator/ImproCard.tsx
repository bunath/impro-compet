import { AnimatePresence, motion } from 'framer-motion';
import { formatClock } from '@/lib/clock';
import type { ImproInfo, LiveTeam } from '@/lib/types';

const NATURE = { comparee: 'Comparée', mixte: 'Mixte' } as const;

/** Carte d'improvisation : affichée dès qu'une catégorie est choisie, jusqu'au lancement du chrono. */
export function ImproCard({
  visible,
  info,
  category,
  teams,
}: {
  visible: boolean;
  info: ImproInfo;
  category: string | null;
  teams: [LiveTeam, LiveTeam];
}) {
  const starter = info.startingTeam !== null ? teams[info.startingTeam] : null;
  return (
    <AnimatePresence>
      {visible && category && (
        <motion.div
          className="absolute inset-0 z-10 grid place-items-center bg-black/60"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ y: 90, scale: 0.92, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 50, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 150, damping: 20 }}
            className="w-[1180px] rounded-[44px] border border-white/15 bg-[#0d0f16] px-20 py-16 text-center shadow-[0_0_140px_rgba(245,158,11,0.18)]"
          >
            <div className="flex items-center justify-center gap-6">
              {info.nature && (
                <motion.span
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                  className="rounded-full bg-white/10 px-9 py-2 text-4xl font-semibold uppercase tracking-[0.25em]"
                >
                  {NATURE[info.nature]}
                </motion.span>
              )}
              {info.nature === 'comparee' && starter && (
                <motion.span
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 }}
                  className="text-4xl font-semibold"
                  style={{ color: starter.color }}
                >
                  Commence : {starter.name}
                </motion.span>
              )}
              {info.nature === 'mixte' && (
                <motion.span
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 }}
                  className="text-4xl font-medium text-white/60"
                >
                  Les deux équipes ensemble
                </motion.span>
              )}
            </div>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3, type: 'spring', stiffness: 140, damping: 16 }}
              className="mt-8 text-[130px] font-extrabold uppercase leading-none tracking-tight text-amber-400"
            >
              {category}
            </motion.div>
            {info.title && (
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45 }}
                className="mt-10 text-[72px] font-semibold leading-tight"
              >
                « {info.title} »
              </motion.div>
            )}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="mt-12 flex justify-center gap-16 text-5xl font-medium text-white/65"
            >
              {info.players !== null && (
                <span>
                  {info.players} joueur{info.players > 1 ? 's' : ''}
                </span>
              )}
              {info.durationSeconds !== null && (
                <span>Durée {formatClock(info.durationSeconds * 1000)}</span>
              )}
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
