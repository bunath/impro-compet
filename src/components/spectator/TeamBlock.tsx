import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { displayScore } from '@/lib/match';
import type { LiveTeam } from '@/lib/types';
import { ScoreDigit } from './ScoreDigit';

export function TeamBlock({
  team,
  index,
  surprise,
  now,
}: {
  team: LiveTeam;
  index: 0 | 1;
  surprise: boolean;
  now: number;
}) {
  const filled = team.fouls > 0 && team.fouls % 3 === 0 ? 3 : team.fouls % 3;
  const prevFouls = useRef(team.fouls);
  const [penaltyAt, setPenaltyAt] = useState(0);

  useEffect(() => {
    if (team.fouls > prevFouls.current && team.fouls % 3 === 0) setPenaltyAt(Date.now());
    prevFouls.current = team.fouls;
  }, [team.fouls]);

  return (
    <motion.div
      className="relative flex flex-1 flex-col items-center justify-center gap-5"
      initial={{ opacity: 0, x: index === 0 ? -90 : 90 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ type: 'spring', stiffness: 90, damping: 18 }}
    >
      {team.logo && <img src={team.logo} alt="" className="h-[120px] w-[120px] object-contain" />}
      <h2 className="max-w-[820px] truncate text-[92px] font-bold uppercase leading-none tracking-tight">
        {team.name}
      </h2>
      <motion.div
        className="h-1.5 rounded-full"
        style={{ background: team.color, boxShadow: `0 0 30px ${team.color}` }}
        animate={{ width: [120, 200, 120] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      />
      <ScoreDigit value={displayScore(team.score, surprise)} color={team.color} />
      <div className="flex items-center gap-3" aria-label={`${team.fouls} fautes`}>
        {[0, 1, 2].map((k) => (
          <motion.span
            key={k}
            className="h-7 w-7 rounded-full border-[3px]"
            animate={{
              scale: filled > k ? 1 : 0.85,
              backgroundColor: filled > k ? '#ef4444' : 'rgba(255,255,255,0)',
              borderColor: filled > k ? '#ef4444' : 'rgba(255,255,255,0.25)',
            }}
            transition={{ type: 'spring', stiffness: 420, damping: 16 }}
          />
        ))}
        <span className="ml-3 text-4xl font-semibold text-white/60">
          {team.fouls} faute{team.fouls > 1 ? 's' : ''}
        </span>
      </div>
      <AnimatePresence>
        {now - penaltyAt < 3200 && (
          <motion.div
            initial={{ y: 30, opacity: 0, scale: 0.8 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -20, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 16 }}
            className="absolute bottom-[-10px] rounded-full bg-red-500 px-10 py-3 text-4xl font-bold uppercase tracking-widest text-white"
          >
            Pénalité · +1 point adverse
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
