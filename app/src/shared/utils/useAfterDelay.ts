import { useEffect, useState } from 'react';

/**
 * Vira `true` só depois de `active` ficar ligado por `delayMs`, e volta a `false` ao desligar.
 * Serve para o indicador de carregando: se a resposta vem rápido, ele nem aparece e não pisca.
 */
export function useAfterDelay(active: boolean, delayMs: number): boolean {
  const [elapsed, setElapsed] = useState(false);

  useEffect(() => {
    if (!active) {
      setElapsed(false);
      return;
    }
    const timer = setTimeout(() => setElapsed(true), delayMs);
    return () => clearTimeout(timer);
  }, [active, delayMs]);

  return active && elapsed;
}
