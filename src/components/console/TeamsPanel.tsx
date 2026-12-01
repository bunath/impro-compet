import { Card, Stepper } from '@/components/ui';
import type { TeamIndex } from '@/lib/match';
import { useMatchStore } from '@/store/matchStore';

function TeamColumn({ index }: { index: TeamIndex }) {
  const team = useMatchStore((s) => s.live.teams[index]);
  const m = useMatchStore();
  const filled = team.fouls > 0 && team.fouls % 3 === 0 ? 3 : team.fouls % 3;
  return (
    <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden rounded-lg border border-line bg-panel-2">
      <span className="h-1 w-full" style={{ background: team.color }} />
      <input
        value={team.name}
        onChange={(e) => m.setTeamName(index, e.target.value)}
        aria-label={`Nom équipe ${index + 1}`}
        className="mx-3 mt-3 truncate bg-transparent text-center text-xl font-bold outline-none focus:text-accent"
      />
      <div className="flex flex-1 flex-col items-center justify-center gap-1">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted">
          Points
        </span>
        <Stepper
          big
          label="Point"
          value={team.score}
          onInc={() => m.addPoint(index, 1)}
          onDec={() => m.addPoint(index, -1)}
        />
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-3">
        <div>
          <span className="block text-[10px] font-semibold uppercase tracking-wider text-muted">
            Fautes
          </span>
          <div className="mt-1 flex gap-1.5" aria-hidden>
            {[0, 1, 2].map((k) => (
              <span
                key={k}
                className={`h-3 w-3 rounded-full border-2 ${filled > k ? 'border-danger bg-danger' : 'border-line'}`}
              />
            ))}
          </div>
        </div>
        <Stepper
          label="Faute"
          value={team.fouls}
          onInc={() => m.addFoul(index, 1)}
          onDec={() => m.addFoul(index, -1)}
        />
      </div>
    </div>
  );
}

export function TeamsPanel() {
  return (
    <Card
      title="Équipes · 3 fautes = +1 point à l’adversaire"
      className="flex min-h-[300px] flex-1 flex-col"
    >
      <div className="flex min-h-0 flex-1 gap-3">
        <TeamColumn index={0} />
        <TeamColumn index={1} />
      </div>
    </Card>
  );
}
