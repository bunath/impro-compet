import { Button, Card } from '@/components/ui';
import type { Category } from '@/lib/types';
import { useMatchStore } from '@/store/matchStore';

const cell = '!h-auto min-h-8 justify-start whitespace-normal py-1.5 text-left leading-tight';

export function CategoryList({
  categories,
  allowNone,
}: {
  categories: Category[];
  allowNone: boolean;
}) {
  const current = useMatchStore((s) => s.live.category);
  const select = useMatchStore((s) => s.selectCategory);
  return (
    <Card title={`Catégories · ${categories.length}`} className="flex min-h-0 flex-1 flex-col">
      <div className="grid min-h-0 flex-1 grid-cols-2 content-start gap-1.5 overflow-y-auto pr-1">
        {allowNone && (
          <Button
            active={current === null}
            onClick={() => select(null)}
            className={`${cell} col-span-2`}
          >
            Pas de catégorie
          </Button>
        )}
        {categories.map((c) => (
          <Button
            key={c.id}
            title={c.description ?? c.name}
            active={current === c.name}
            onClick={() => select(c.name)}
            className={cell}
          >
            {c.name}
          </Button>
        ))}
      </div>
    </Card>
  );
}
