import Animated, { FadeIn } from 'react-native-reanimated';
import { Box } from './base';
import { ErrorMessage } from './ErrorMessage';

/**
 * Aviso de que puxar para atualizar falhou. Os dados de antes continuam na tela, abaixo dele.
 * Surge suavemente, e o leitor de tela o anuncia.
 */
export function RefreshFailedMessage() {
  return (
    <Animated.View entering={FadeIn}>
      <Box marginTop={16} paddingHorizontal={40}>
        <ErrorMessage>
          Não foi possível atualizar. Puxe a tela para tentar de novo.
        </ErrorMessage>
      </Box>
    </Animated.View>
  );
}
