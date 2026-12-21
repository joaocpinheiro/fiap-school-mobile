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
import { ReadySchedule } from './ReadySchedule';
import { useSchedule } from './useSchedule';

type Props = {
  studentRm: number;
};

// Se a agenda chega antes disto, o indicador nem aparece.
const SPINNER_DELAY_MS = 200;

/**
 * A agenda de um aluno, em cada passo: carregando, erro, vazia ou pronta. Fora da primeira
 * carga, puxar a tela para baixo busca de novo.
 */
export function StudentSchedule({ studentRm }: Props) {
  const { colors } = useTheme<Theme>();
  const { state, reload, refresh, refreshing, refreshFailed } =
    useSchedule(studentRm);
  const showSpinner = useAfterDelay(
    state.status === 'loading',
    SPINNER_DELAY_MS,
  );
  const refreshControl = useRefreshControl({
    refreshing,
    onRefresh: refresh,
    enabled: state.status !== 'loading',
  });

  if (state.status === 'ready' && state.days.length > 0) {
    return (
      <ReadySchedule
        days={state.days}
        refreshing={refreshing}
        onRefresh={refresh}
        refreshFailed={refreshFailed}
      />
    );
  }

  return (
    <Box flex={1}>
      <ScrollView testID="schedule-scroll" refreshControl={refreshControl}>
        <SectionTitle>AGENDA</SectionTitle>
        {state.status === 'ready' && refreshFailed && <RefreshFailedMessage />}
        <Box marginTop={80}>
          {showSpinner && (
            <ActivityIndicator
              color={colors.primary}
              size="large"
              accessibilityLabel="Carregando as aulas"
            />
          )}
          {state.status === 'error' && (
            <ErrorState
              message="Não foi possível carregar as aulas. Pode tentar novamente?"
              onRetry={reload}
            />
          )}
          {state.status === 'ready' && (
            <EmptyMessage>
              Este aluno ainda não tem aulas cadastradas.
            </EmptyMessage>
          )}
        </Box>
      </ScrollView>
    </Box>
  );
}
