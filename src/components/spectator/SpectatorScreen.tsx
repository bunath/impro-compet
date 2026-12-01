import { AnimatePresence, motion } from 'framer-motion';
import { CAUCUS_SECONDS } from '@/lib/match';
import { remainingMs } from '@/lib/clock';
import type { LiveState } from '@/lib/types';
import { AmbientLights } from './AmbientLights';
import { ClockDisplay } from './ClockDisplay';
import { HalftimeView } from './HalftimeView';
import { ImproCard } from './ImproCard';
import { IntroOverlay } from './IntroOverlay';
import { MessageBanner } from './MessageBanner';
import { TeamBlock } from './TeamBlock';

/** Rendu pur 1920×1080 : fenêtre spectateur ET aperçu de la régie (`withVideo` = false dans l'aperçu). */
export function SpectatorScreen({
  live,
  now,
  withVideo = true,
}: {
  live: LiveState;
  now: number;
  withVideo?: boolean;
}) {
  const message = live.message && live.message.endsAt > now ? live.message : null;
  const [a, b] = live.teams;
  const timerMs = remainingMs(live.timer, now);
  const cardUp = live.cardEnabled && live.cardVisible && live.category !== null;

  // Barre de progression : durée annoncée, ou 20 s pendant un caucus.
  const total =
    live.timerLabel === 'Caucus'
      ? CAUCUS_SECONDS * 1000
      : live.impro.durationSeconds !== null
        ? live.impro.durationSeconds * 1000
        : 0;
  const ratio = total > 0 ? Math.min(1, timerMs / total) : 0;

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#07080c] text-white">
      <AmbientLights colors={[a.color, b.color]} />

      <motion.div
        className="relative h-full w-full"
        animate={{ opacity: cardUp ? 0.25 : 1, scale: cardUp ? 0.97 : 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="relative flex h-[150px] items-center justify-between border-b border-white/10 px-20">
          <AnimatePresence mode="wait">
            <motion.div
              key={live.category ?? 'none'}
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 40 }}
              transition={{ duration: 0.3 }}
              className="text-4xl font-semibold uppercase tracking-[0.2em] text-amber-400"
            >
              {live.category ?? ''}
            </motion.div>
          </AnimatePresence>
          {live.timerEnabled && (
            <ClockDisplay
              ms={timerMs}
              running={live.timer.startedAt !== null}
              label={live.timerLabel}
            />
          )}
          {live.timerEnabled && total > 0 && (
            <div
              className="absolute bottom-0 left-0 h-[6px] bg-amber-400"
              style={{
                width: `${ratio * 100}%`,
                background:
                  timerMs <= 10000 && live.timer.startedAt !== null ? '#f87171' : '#fbbf24',
                boxShadow: '0 0 24px rgba(251,191,36,0.6)',
              }}
            />
          )}
        </div>

        <div className="flex h-[930px] items-stretch px-16">
          <TeamBlock team={a} index={0} surprise={live.surprise} now={now} />
          <div className="my-24 w-px bg-white/10" />
          <TeamBlock team={b} index={1} surprise={live.surprise} now={now} />
        </div>
      </motion.div>

      <ImproCard visible={cardUp} info={live.impro} category={live.category} teams={live.teams} />

      <AnimatePresence>
        {live.halftime.active && (
          <HalftimeView ms={remainingMs(live.halftime, now)} total={live.halftime.durationMs} />
        )}
        {message && <MessageBanner key={message.endsAt} text={message.text} />}
      </AnimatePresence>

      <IntroOverlay intro={live.intro} matchName={live.matchName} now={now} withVideo={withVideo} />
    </div>
  );
}
