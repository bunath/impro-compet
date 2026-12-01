import { motion } from 'framer-motion';

/** Ambiance vivante en arrière-plan : halos aux couleurs des équipes et faisceaux qui oscillent. */
export function AmbientLights({ colors }: { colors: [string, string] }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {colors.map((c, i) => (
        <motion.div
          key={i}
          className="absolute top-[-10%] h-[130%] w-[1100px]"
          style={{
            ...(i === 0 ? { left: '-12%' } : { right: '-12%' }),
            background: `radial-gradient(closest-side, ${c}, transparent)`,
          }}
          animate={{ x: i === 0 ? [0, 80, 0] : [0, -80, 0], opacity: [0.1, 0.2, 0.1] }}
          transition={{ duration: 9 + i * 2, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
      {[22, 50, 78].map((left, i) => (
        <motion.div
          key={left}
          className="absolute top-0 h-[1150px] w-[420px] origin-top"
          style={{
            left: `${left}%`,
            marginLeft: -210,
            clipPath: 'polygon(46% 0, 54% 0, 100% 100%, 0 100%)',
            background: 'linear-gradient(to bottom, rgba(255,255,255,0.09), transparent 80%)',
          }}
          animate={{ rotate: [-7 + i * 2, 7 - i * 2, -7 + i * 2] }}
          transition={{ duration: 11 + i * 2.5, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
    </div>
  );
}
