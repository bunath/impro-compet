import { motion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useAppStore } from '@/store/appStore';

/** Vidéo de démarrage (public/splash.mp4, générée par tools/render_splash.py) puis « Bienvenue ». */
export function SplashPage() {
  const go = useAppStore((s) => s.go);
  const firstRunDone = useAppStore((s) => s.firstRunDone);
  const [showTitle, setShowTitle] = useState(false);
  const left = useRef(false);

  const next = useCallback(() => {
    if (left.current) return;
    left.current = true;
    go(firstRunDone ? 'welcome' : 'download');
  }, [go, firstRunDone]);

  const finish = useCallback(() => {
    setShowTitle(true);
    window.setTimeout(next, 1400);
  }, [next]);

  // Sécurité : si la vidéo ne peut pas être lue (codec absent…), on avance quand même.
  useEffect(() => {
    const t = window.setTimeout(finish, 9000);
    return () => window.clearTimeout(t);
  }, [finish]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-black">
      <video
        className="h-full w-full object-cover"
        src="/splash.mp4"
        autoPlay
        muted
        playsInline
        preload="auto"
        onTimeUpdate={(e) => e.currentTarget.currentTime > 4 && setShowTitle(true)}
        onEnded={finish}
        onError={finish}
      />
      <motion.h1
        className="pointer-events-none absolute inset-x-0 bottom-[12%] text-center text-4xl font-semibold uppercase tracking-[0.45em] text-white/90 drop-shadow-lg"
        initial={{ opacity: 0, y: 16, filter: 'blur(8px)' }}
        animate={showTitle ? { opacity: 1, y: 0, filter: 'blur(0px)' } : {}}
        transition={{ duration: 0.9 }}
      >
        Bienvenue
      </motion.h1>
    </div>
  );
}
