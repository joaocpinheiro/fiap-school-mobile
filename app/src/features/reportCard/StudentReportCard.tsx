import { useTheme } from '@shopify/restyle';
import { ActivityIndicator, ScrollView } from 'react-native';
import type { Theme } from '../../shared/theme';
import { Box, ErrorState, SectionTitle, Text } from '../../shared/ui';
import { useAfterDelay } from '../../shared/utils/useAfterDelay';
import { ReadyReportCard } from './ReadyReportCard';
import { useReportCards } from './useReportCards';

type Props = {
  studentRm: number;
};

// Se o boletim chega antes disto, o indicador nem aparece.
const SPINNER_DELAY_MS = 200;

/** O boletim de um aluno, em cada passo: carregando, erro, vazio ou pronto. */
export function StudentReportCard({ studentRm }: Props) {
  const { colors } = useTheme<Theme>();
  const { state, reload } = useReportCards(studentRm);
  const showSpinner = useAfterDelay(
    state.status === 'loading',
    SPINNER_DELAY_MS,
  );

  if (state.status === 'ready' && state.cards.length > 0) {
    return <ReadyReportCard cards={state.cards} />;
  }

  return (
    <Box flex={1}>
      <ScrollView>
        <SectionTitle>BOLETIM</SectionTitle>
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
            <Text textAlign="center" paddingHorizontal={40}>
              Este aluno ainda não tem boletim.
            </Text>
          )}
        </Box>
      </ScrollView>
    </Box>
  );
}
