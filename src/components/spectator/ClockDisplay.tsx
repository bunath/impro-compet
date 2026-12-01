import { motion } from 'framer-motion';
import { formatClock } from '@/lib/clock';

/** Chrono : pulse chaque seconde et passe au rouge dans les 10 dernières secondes. */
export function ClockDisplay({
  ms,
  running,
  label,
}: {
  ms: number;
  running: boolean;
  label: string | null;
}) {
  const sec = Math.ceil(ms / 1000);
  const urgent = running && sec > 0 && sec <= 10;
  return (
    <div className="flex items-center gap-8">
      {label && (
        <span className="rounded-full border-2 border-amber-400/70 px-8 py-2 text-4xl font-semibold uppercase tracking-[0.25em] text-amber-400">
          {label}
        </span>
      )}
      <motion.div
        key={urgent ? sec : 'steady'}
        initial={urgent ? { scale: 1.2 } : false}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 14 }}
        className={`font-display text-[110px] leading-none ${urgent ? 'text-red-400' : ''}`}
      >
        {formatClock(ms)}
      </motion.div>
    </div>
  );
}
