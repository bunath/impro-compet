import { Eye, EyeOff } from 'lucide-react';
import { Button, Card, Field, Segmented } from '@/components/ui';
import type { ImproNature } from '@/lib/types';
import { useMatchStore } from '@/store/matchStore';

/**
 * Improvisation en cours : nature (comparée = chaque équipe à son tour, une équipe commence ;
 * mixte = les deux équipes jouent ensemble), titre, nombre de joueurs, carte affichée au public.
 */
export function ImproPanel() {
  const m = useMatchStore();
  const { impro, cardEnabled, cardVisible, teams } = m.live;
  return (
    <Card
      title="Improvisation"
      action={
        <Button
          size="sm"
          disabled={!cardEnabled}
          icon={cardVisible ? <EyeOff size={13} /> : <Eye size={13} />}
          onClick={() => m.setCardVisible(!cardVisible)}
        >
          {cardVisible ? 'Masquer la carte' : 'Afficher la carte'}
        </Button>
      }
    >
      <div className="flex flex-wrap items-end gap-x-5 gap-y-3">
        <Segmented<ImproNature>
          label="Nature"
          value={impro.nature}
          onChange={m.setNature}
          options={[
            { value: 'comparee', label: 'Comparée' },
            { value: 'mixte', label: 'Mixte' },
          ]}
        />
        {impro.nature === 'comparee' && (
          <Segmented<0 | 1>
            label="Commence"
            value={impro.startingTeam}
            onChange={m.setStartingTeam}
            options={[
              { value: 0, label: teams[0].name, color: teams[0].color },
              { value: 1, label: teams[1].name, color: teams[1].color },
            ]}
          />
        )}
        {impro.nature === 'mixte' && (
          <p className="pb-1.5 text-xs text-muted">Les deux équipes jouent ensemble.</p>
        )}
        <div className="min-w-[160px] flex-1">
          <Field
            label="Titre"
            value={impro.title}
            onChange={m.setImproTitle}
            placeholder="Titre de l’improvisation"
          />
        </div>
        <div className="w-20">
          <Field
            label="Joueurs"
            type="number"
            min={1}
            max={12}
            value={impro.players ?? ''}
            onChange={(v) => m.setPlayers(v === '' ? null : Math.max(1, Number(v)))}
          />
        </div>
      </div>
    </Card>
  );
}
