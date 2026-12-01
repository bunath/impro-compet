import { AnimatePresence, motion, type Variants } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

const variants: Variants = {
  enter: (d: number) => ({ y: d * 170, opacity: 0, scale: 0.85 }),
  center: { y: 0, opacity: 1, scale: 1 },
  exit: (d: number) => ({ y: -d * 170, opacity: 0, scale: 0.85 }),
};

/** Chiffre qui défile vers le haut (point gagné) ou vers le bas (point retiré), avec une onde de lumière. */
export function ScoreDigit({ value, color }: { value: string; color: string }) {
  const prev = useRef(value);
  const first = useRef(true);
  const [pulse, setPulse] = useState(0);
  const dir = Number(value) < Number(prev.current) ? -1 : 1;

  useEffect(() => {
    prev.current = value;
    if (first.current) first.current = false;
    else setPulse((p) => p + 1);
  }, [value]);

  return (
    <div className="relative flex h-[420px] w-[620px] items-center justify-center">
      {pulse > 0 && (
        <motion.div
          key={pulse}
          className="absolute h-[520px] w-[520px] rounded-full"
          style={{ background: `radial-gradient(circle, ${color}aa 0%, transparent 65%)` }}
          initial={{ opacity: 0.9, scale: 0.5 }}
          animate={{ opacity: 0, scale: 1.9 }}
          transition={{ duration: 1 }}
        />
      )}
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
        <AnimatePresence mode="popLayout" custom={dir} initial={false}>
          <motion.div
            key={value}
            custom={dir}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            className="font-display text-[440px] leading-none"
            style={{ textShadow: `0 0 70px ${color}55` }}
          >
            {value === '?' ? (
              <motion.span
                className="inline-block"
                animate={{ rotate: [-5, 5, -5] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
              >
                ?
              </motion.span>
            ) : (
              value
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
