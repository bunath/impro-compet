import { Card } from '@/components/ui';
import { ScaledStage } from '@/components/spectator/ScaledStage';
import { SpectatorScreen } from '@/components/spectator/SpectatorScreen';
import { useMatchStore } from '@/store/matchStore';

export function SpectatorPreview({ now }: { now: number }) {
  const live = useMatchStore((s) => s.live);
  return (
    <Card title="Écran public · aperçu live" className="shrink-0">
      <div className="aspect-video w-full overflow-hidden rounded-md border border-line">
        <ScaledStage>
          <SpectatorScreen live={live} now={now} withVideo={false} />
        </ScaledStage>
      </div>
    </Card>
  );
}
