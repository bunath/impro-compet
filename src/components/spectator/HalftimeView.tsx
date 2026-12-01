import { motion } from 'framer-motion';
import { formatClock } from '@/lib/clock';

const R = 330;
const CIRC = 2 * Math.PI * R;

/** Mi-temps : anneau de progression qui se vide, légère respiration. */
export function HalftimeView({ ms, total }: { ms: number; total: number }) {
  const ratio = total > 0 ? Math.min(1, ms / total) : 0;
  return (
    <motion.div
      className="absolute inset-0 z-10 grid place-items-center bg-[#07080c]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="relative grid place-items-center"
        animate={{ scale: [1, 1.015, 1] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      >
        <svg width={780} height={780} viewBox="0 0 780 780" className="-rotate-90">
          <circle
            cx={390}
            cy={390}
            r={R}
            stroke="rgba(255,255,255,0.08)"
            strokeWidth={18}
            fill="none"
          />
          <circle
            cx={390}
            cy={390}
            r={R}
            stroke="#fbbf24"
            strokeWidth={18}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={CIRC}
            strokeDashoffset={CIRC * (1 - ratio)}
            style={{ filter: 'drop-shadow(0 0 26px rgba(251,191,36,0.55))' }}
          />
        </svg>
        <div className="absolute text-center">
          <p className="text-[64px] font-semibold uppercase tracking-[0.35em] text-amber-400">
            Mi-temps
          </p>
          <p className="font-display text-[230px] leading-none">{formatClock(ms)}</p>
        </div>
      </motion.div>
    </motion.div>
  );
}
