import { motion } from 'framer-motion';

export function MessageBanner({ text }: { text: string }) {
  return (
    <motion.div
      initial={{ y: 240, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 240, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 140, damping: 18 }}
      className="absolute inset-x-0 bottom-0 z-20 overflow-hidden bg-amber-400 px-24 py-12 text-center text-[88px] font-bold uppercase leading-tight tracking-tight text-black"
    >
      <motion.span
        className="pointer-events-none absolute inset-y-0 left-0 w-1/4 -skew-x-12 bg-white/45"
        initial={{ x: '-150%' }}
        animate={{ x: '520%' }}
        transition={{ duration: 1.5, delay: 0.4, ease: 'easeInOut' }}
      />
      <span className="relative">{text}</span>
    </motion.div>
  );
}
