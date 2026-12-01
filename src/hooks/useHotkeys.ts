import { useEffect } from 'react';
import type { MessagePreset } from '@/lib/types';
import { useMatchStore } from '@/store/matchStore';

export const SHORTCUTS: { keys: string; label: string }[] = [
  { keys: 'Espace', label: 'Play / pause du chrono' },
  { keys: 'C', label: 'Caucus de 20 secondes' },
  { keys: '1  /  Maj+1', label: 'Équipe A : +1 / −1 point' },
  { keys: '2  /  Maj+2', label: 'Équipe B : +1 / −1 point' },
  { keys: '3  /  Maj+3', label: 'Équipe A : +1 / −1 faute' },
  { keys: '4  /  Maj+4', label: 'Équipe B : +1 / −1 faute' },
  { keys: 'H', label: 'Mi-temps : play / pause' },
  { keys: 'S', label: 'Mode surprise' },
  { keys: 'K', label: 'Afficher / masquer la carte d’improvisation' },
  { keys: 'Alt+1 … Alt+9', label: 'Afficher le message prédéfini n° 1 … 9' },
  { keys: 'Échap', label: 'Masquer le message' },
  { keys: '?', label: 'Afficher / masquer cette aide' },
];

/** Raccourcis de la régie. Basés sur la position physique des touches (`code`) : valables en AZERTY comme en QWERTY. */
export function useHotkeys(messages: MessagePreset[], toggleHelp: () => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable))
        return;
      if (e.ctrlKey || e.metaKey) return;
      const m = useMatchStore.getState();
      const delta = e.shiftKey ? -1 : 1;
      let handled = true;

      if (e.key === '?') toggleHelp();
      else if (e.altKey && /^Digit[1-9]$/.test(e.code)) {
        const preset = messages[Number(e.code.slice(5)) - 1];
        if (preset) m.showMessage(preset.text, preset.seconds);
      } else if (e.altKey) handled = false;
      else
        switch (e.code) {
          case 'Space':
            m.toggleTimerRun();
            break;
          case 'KeyC':
            m.startCaucus();
            break;
          case 'Digit1':
            m.addPoint(0, delta);
            break;
          case 'Digit2':
            m.addPoint(1, delta);
            break;
          case 'Digit3':
            m.addFoul(0, delta);
            break;
          case 'Digit4':
            m.addFoul(1, delta);
            break;
          case 'KeyH':
            m.toggleHalftime();
            break;
          case 'KeyS':
            m.toggleSurprise();
            break;
          case 'KeyK':
            m.setCardVisible(!m.live.cardVisible);
            break;
          case 'Escape':
            m.clearMessage();
            break;
          default:
            handled = false;
        }

      if (handled) {
        e.preventDefault();
        // Évite qu'un bouton resté actif se déclenche aussi avec Espace.
        (document.activeElement as HTMLElement | null)?.blur?.();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [messages, toggleHelp]);
}
