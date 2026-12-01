import { ImagePlus, X } from 'lucide-react';
import { useRef } from 'react';
import { Button } from '@/components/ui';

/** Réduit l'image à 256 px max et la renvoie en data URL PNG (stockée dans la configuration). */
async function toLogo(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 256 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/png');
}

export function LogoPicker({
  value,
  onChange,
}: {
  value?: string;
  onChange: (logo: string | undefined) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="flex items-center gap-2">
      {value && <img src={value} alt="" className="h-8 w-8 rounded-md bg-panel-2 object-contain" />}
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (!file) return;
          try {
            onChange(await toLogo(file));
          } catch {
            /* image illisible : on ignore */
          }
        }}
      />
      <Button size="sm" icon={<ImagePlus size={13} />} onClick={() => input.current?.click()}>
        {value ? 'Changer le logo' : 'Logo (optionnel)'}
      </Button>
      {value && (
        <Button
          size="sm"
          variant="danger"
          aria-label="Retirer le logo"
          onClick={() => onChange(undefined)}
        >
          <X size={13} />
        </Button>
      )}
    </div>
  );
}
