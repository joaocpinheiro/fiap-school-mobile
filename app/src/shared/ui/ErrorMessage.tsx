import { useEffect } from 'react';
import { AccessibilityInfo } from 'react-native';
import { Text } from './base';

/** Mensagem de erro que o leitor de tela anuncia assim que ela aparece. */
export function ErrorMessage({ children }: { children: string }) {
  useEffect(() => {
    // O accessibilityLiveRegion não serve aqui: não existe no iPhone, e o TalkBack não fala um texto
    // que acabou de entrar na tela, só um que muda. No iPhone, a fila espera a fala atual terminar.
    AccessibilityInfo.announceForAccessibilityWithOptions(children, {
      queue: true,
    });
  }, [children]);

  return (
    <Text variant="feedback" textAlign="center" role="alert">
      {children}
    </Text>
  );
}
