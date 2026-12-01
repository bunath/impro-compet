import { motion } from 'framer-motion';

export const INTRO_MS = 9600;

/**
 * Intro « c'est parti » côté public : vidéo du palet, nom du match, puis « C’est parti ! ».
 * Entièrement pilotée par l'horloge (now − startedAt) : pas d'état local.
 */
export function IntroOverlay({
  intro,
  matchName,
  now,
  withVideo,
}: {
  intro: { startedAt: number } | null;
  matchName: string;
  now: number;
  withVideo: boolean;
}) {
  if (!intro) return null;
  const e = now - intro.startedAt;
  if (e < 0 || e > INTRO_MS) return null;
  const stage = e < 3200 ? 0 : e < 6000 ? 1 : 2;

  return (
    <motion.div
      key={intro.startedAt}
      className="absolute inset-0 z-50 overflow-hidden bg-black"
      animate={{ opacity: e > 8800 ? 0 : 1 }}
      transition={{ duration: 0.7 }}
    >
      {withVideo ? (
        <video
          src="/splash.mp4"
          autoPlay
          muted
          playsInline
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,#1b2240,#05060a_70%)]" />
      )}
      <div className="absolute inset-0 bg-black/25" />

      <motion.div
        className="absolute inset-x-0 top-[42%] -translate-y-1/2 px-16 text-center font-display text-[150px] font-extrabold uppercase leading-none tracking-tight text-white drop-shadow-2xl"
        initial={{ opacity: 0, y: 50, filter: 'blur(18px)' }}
        animate={
          stage >= 1
            ? {
                opacity: 1,
                y: stage === 2 ? -170 : 0,
                scale: stage === 2 ? 0.5 : 1,
                filter: 'blur(0px)',
              }
            : {}
        }
        transition={{ duration: 1.1, ease: [0.2, 0.8, 0.2, 1] }}
      >
        {matchName}
      </motion.div>

      {stage === 2 && (
        <>
          <motion.div
            className="absolute inset-0 bg-white"
            initial={{ opacity: 0.85 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
          />
          {[0, 1, 2].map((k) => (
            <motion.div
              key={k}
              className="absolute left-1/2 top-[58%] h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-amber-400"
              initial={{ scale: 0.2, opacity: 0.9 }}
              animate={{ scale: 5 + k * 1.2, opacity: 0 }}
              transition={{ duration: 1.7, delay: k * 0.18, ease: 'easeOut' }}
            />
          ))}
          <motion.div
            className="absolute inset-x-0 top-[58%] -translate-y-1/2 text-center font-display text-[240px] font-extrabold uppercase leading-none text-amber-400"
            style={{ textShadow: '0 0 100px rgba(245,158,11,0.6)' }}
            initial={{ scale: 0.3, opacity: 0, rotate: -6 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 170, damping: 12 }}
          >
            C’est parti !
          </motion.div>
        </>
      )}
    </motion.div>
  );
}
