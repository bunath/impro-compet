import { Download, ExternalLink, Keyboard, Play, Settings2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { CategoryList } from '@/components/console/CategoryList';
import { HalftimePanel } from '@/components/console/HalftimePanel';
import { ImproPanel } from '@/components/console/ImproPanel';
import { MessagePanel } from '@/components/console/MessagePanel';
import { ShortcutsDialog } from '@/components/console/ShortcutsDialog';
import { SpectatorPreview } from '@/components/console/SpectatorPreview';
import { TeamsPanel } from '@/components/console/TeamsPanel';
import { TimeControls } from '@/components/console/TimeControls';
import { Button, Toggle } from '@/components/ui';
import { usePublishLive } from '@/hooks/useBusState';
import { useHotkeys } from '@/hooks/useHotkeys';
import { useNow } from '@/hooks/useNow';
import { exportCurrentMatch } from '@/services/quit';
import { openSpectatorWindow } from '@/services/windows';
import { useAppStore } from '@/store/appStore';
import { useLibraryStore } from '@/store/libraryStore';
import { useMatchStore } from '@/store/matchStore';

/** Régie : tout est à portée de clic ou de clavier, aucune navigation pendant le match. */
export function ConsolePage() {
  const config = useLibraryStore((s) => s.config);
  const surprise = useMatchStore((s) => s.live.surprise);
  const cardEnabled = useMatchStore((s) => s.live.cardEnabled);
  const [helpOpen, setHelpOpen] = useState(false);
  const toggleHelp = useCallback(() => setHelpOpen((v) => !v), []);
  const now = useNow(200);
  usePublishLive();
  useHotkeys(config.messagePresets, toggleHelp);

  // Arrête automatiquement les chronos arrivés à zéro.
  useEffect(() => useMatchStore.getState().stopClocksIfElapsed(now), [now]);

  // Ouvre (ou ramène) l'écran spectateur, puis lance l'intro « nom du match + C’est parti ! ».
  const launchMatch = async () => {
    await openSpectatorWindow();
    window.setTimeout(() => useMatchStore.getState().launchIntro(), 1500);
  };

  return (
    <div className="flex h-full flex-col">
      <header className="flex h-11 shrink-0 items-center gap-3 border-b border-line bg-panel px-3">
        <span className="text-[13px] font-semibold">{config.name}</span>
        <span className="h-4 w-px bg-line" />
        <Toggle
          checked={surprise}
          onChange={useMatchStore.getState().toggleSurprise}
          label={surprise ? 'Surprise : points masqués' : 'Mode surprise'}
        />
        <Toggle
          checked={cardEnabled}
          onChange={useMatchStore.getState().toggleCardEnabled}
          label="Carte d’impro"
        />
        <div className="ml-auto flex items-center gap-2">
          <Button
            size="sm"
            variant="primary"
            icon={<Play size={13} />}
            onClick={() => void launchMatch()}
          >
            Lancer le match
          </Button>
          <Button
            size="sm"
            icon={<ExternalLink size={13} />}
            onClick={() => void openSpectatorWindow()}
          >
            Écran spectateur
          </Button>
          <Button size="sm" icon={<Download size={13} />} onClick={() => void exportCurrentMatch()}>
            Exporter
          </Button>
          <Button size="sm" icon={<Keyboard size={13} />} onClick={toggleHelp}>
            Raccourcis
          </Button>
          <Button
            size="sm"
            icon={<Settings2 size={13} />}
            onClick={() => useAppStore.getState().go('setup')}
          >
            Préparation
          </Button>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-[17rem_minmax(0,1fr)_20rem] gap-2.5 p-2.5">
        {/* Gauche : temps */}
        <div className="flex min-h-0 flex-col gap-2.5 overflow-y-auto">
          <TimeControls presets={config.timePresets} now={now} />
          <HalftimePanel now={now} />
        </div>

        {/* Centre : le match */}
        <div className="flex min-h-0 min-w-0 flex-col gap-2.5">
          <TeamsPanel />
          <ImproPanel />
          <MessagePanel presets={config.messagePresets} />
        </div>

        {/* Droite : écran public + catégories */}
        <div className="flex min-h-0 flex-col gap-2.5">
          <SpectatorPreview now={now} />
          <CategoryList categories={config.categories} allowNone={config.allowNoCategory} />
        </div>
      </div>
      <ShortcutsDialog open={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
}
