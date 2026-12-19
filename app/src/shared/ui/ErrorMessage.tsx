import { useEffect } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';
import { Text } from './base';

/** Mensagem de erro que o leitor de tela anuncia assim que ela aparece. */
export function ErrorMessage({ children }: { children: string }) {
  useEffect(() => {
    // No Android, quem anuncia é o accessibilityLiveRegion, que não existe no iPhone. Anunciar nos
    // dois repetiria a frase. A fila espera o leitor terminar o que já estiver falando.
    if (Platform.OS === 'ios') {
      AccessibilityInfo.announceForAccessibilityWithOptions(children, {
        queue: true,
      });
    }
  }, [children]);

  return (
    <Text
      variant="feedback"
      textAlign="center"
      role="alert"
      accessibilityLiveRegion="polite"
    >
      {children}
    </Text>
  );
}
