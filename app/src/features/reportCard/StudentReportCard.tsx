import { useTheme } from '@shopify/restyle';
import { ActivityIndicator, ScrollView } from 'react-native';
import type { Theme } from '../../shared/theme';
import {
  Box,
  EmptyMessage,
  ErrorState,
  RefreshFailedMessage,
  SectionTitle,
  useRefreshControl,
} from '../../shared/ui';
import { useAfterDelay } from '../../shared/utils/useAfterDelay';
import { ReadyReportCard } from './ReadyReportCard';
import { useReportCards } from './useReportCards';

type Props = {
  studentRm: number;
};

// Se o boletim chega antes disto, o indicador nem aparece.
const SPINNER_DELAY_MS = 200;

/**
 * O boletim de um aluno, em cada passo: carregando, erro, vazio ou pronto. Fora da primeira
 * carga, puxar a tela para baixo busca de novo.
 */
export function StudentReportCard({ studentRm }: Props) {
  const { colors } = useTheme<Theme>();
  const { state, reload, refresh, refreshing, refreshFailed } =
    useReportCards(studentRm);
  const showSpinner = useAfterDelay(
    state.status === 'loading',
    SPINNER_DELAY_MS,
  );
  const refreshControl = useRefreshControl({
    refreshing,
    onRefresh: refresh,
    enabled: state.status !== 'loading',
  });

  if (state.status === 'ready' && state.cards.length > 0) {
    return (
      <ReadyReportCard
        cards={state.cards}
        refreshing={refreshing}
        onRefresh={refresh}
        refreshFailed={refreshFailed}
      />
    );
  }

  return (
    <Box flex={1}>
      <ScrollView testID="report-card-scroll" refreshControl={refreshControl}>
        <SectionTitle>BOLETIM</SectionTitle>
        {state.status === 'ready' && refreshFailed && <RefreshFailedMessage />}
        <Box marginTop={80}>
          {showSpinner && (
            <ActivityIndicator
              color={colors.primary}
              size="large"
              accessibilityLabel="Carregando o boletim"
            />
          )}
          {state.status === 'error' && (
            <ErrorState
              message="Não foi possível carregar o boletim. Pode tentar novamente?"
              onRetry={reload}
            />
          )}
          {state.status === 'ready' && (
            <EmptyMessage>Este aluno ainda não tem boletim.</EmptyMessage>
          )}
        </Box>
      </ScrollView>
    </Box>
  );
}
