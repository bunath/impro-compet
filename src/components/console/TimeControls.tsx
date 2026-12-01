import { Minus, Pause, Play, Plus, Users } from 'lucide-react';
import { Button, Card, Toggle } from '@/components/ui';
import { formatClock, remainingMs } from '@/lib/clock';
import { CAUCUS_SECONDS } from '@/lib/match';
import type { TimePreset } from '@/lib/types';
import { useMatchStore } from '@/store/matchStore';

export function TimeControls({ presets, now }: { presets: TimePreset[]; now: number }) {
  const m = useMatchStore();
  const { timer, timerEnabled } = m.live;
  const running = timer.startedAt !== null;
  return (
    <Card title="Temps" action={<Toggle checked={timerEnabled} onChange={m.toggleTimerEnabled} />}>
      <div className={`space-y-2.5 ${timerEnabled ? '' : 'pointer-events-none opacity-40'}`}>
        <div className="text-center font-display text-5xl">
          {formatClock(remainingMs(timer, now))}
        </div>
        <Button
          variant="primary"
          size="lg"
          className="w-full"
          icon={running ? <Pause size={15} /> : <Play size={15} />}
          onClick={m.toggleTimerRun}
        >
          {running ? 'Pause' : 'Play'}
        </Button>
        <div className="grid grid-cols-2 gap-2">
          <Button icon={<Minus size={13} />} onClick={() => m.addTime(-10)}>
            10 s
          </Button>
          <Button icon={<Plus size={13} />} onClick={() => m.addTime(10)}>
            10 s
          </Button>
        </div>
        <Button className="w-full" icon={<Users size={14} />} onClick={m.startCaucus}>
          Caucus {CAUCUS_SECONDS} s
        </Button>
        {presets.length > 0 && (
          <div className="grid grid-cols-3 gap-1.5 border-t border-line pt-2.5">
            {presets.map((p) => (
              <Button key={p.id} size="sm" className="w-full" onClick={() => m.setTimer(p.seconds)}>
                {p.label}
              </Button>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}
