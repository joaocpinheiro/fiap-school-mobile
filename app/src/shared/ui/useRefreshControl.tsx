import { useTheme } from '@shopify/restyle';
import { RefreshControl } from 'react-native';
import type { Theme } from '../theme';

type Options = {
  refreshing: boolean;
  onRefresh: () => void;
  /** Falso com uma lista de escolha aberta por cima da tela. */
  enabled?: boolean;
};

/**
 * O "puxar para atualizar" nativo de cada sistema, com as cores do tema, para o `refreshControl`
 * de um `ScrollView`. O mesmo elemento fica sempre no `ScrollView`: tirá-lo no Android recriaria
 * a rolagem e perderia a posição.
 */
export function useRefreshControl({
  refreshing,
  onRefresh,
  enabled = true,
}: Options) {
  const { colors } = useTheme<Theme>();

  return (
    <RefreshControl
      refreshing={refreshing}
      // `enabled` só existe no Android. No iPhone a lista aberta já trava a rolagem, e sem
      // `onRefresh` nenhum dos dois busca.
      enabled={enabled}
      onRefresh={enabled ? onRefresh : undefined}
      // Android: o círculo é branco por padrão, e o turquesa some nele.
      colors={[colors.primary]}
      progressBackgroundColor={colors.surface}
      // iPhone
      tintColor={colors.primary}
    />
  );
}
