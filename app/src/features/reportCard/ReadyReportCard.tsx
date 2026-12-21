import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import Animated, {
  FadeInDown,
  LinearTransition,
} from 'react-native-reanimated';
import type { ReportCard } from '../../shared/data';
import { theme } from '../../shared/theme';
import {
  Box,
  DropdownList,
  DropdownTrigger,
  EmptyMessage,
  RefreshFailedMessage,
  SectionTitle,
  useDropdown,
  useRefreshControl,
} from '../../shared/ui';
import { TermSection } from './components/TermSection';
import { formatYearLabel } from './format';

// Os trimestres entram um instante depois do anterior, ao abrir a tela e a cada ano escolhido.
const STEP_MS = 80;
const ENTER_MS = 300;

type Props = {
  /** Nunca vazia, do ano mais novo para o mais antigo. Sem boletim, a tela mostra a mensagem. */
  cards: ReportCard[];
  /** Puxar para atualizar: a busca está em andamento. */
  refreshing: boolean;
  onRefresh: () => void;
  /** A última atualização falhou: o boletim na tela é o de antes. */
  refreshFailed: boolean;
};

/** Boletim carregado: escolha do ano e os trimestres dele. Abre no ano mais recente. */
export function ReadyReportCard({
  cards,
  refreshing,
  onRefresh,
  refreshFailed,
}: Props) {
  const [selectedYear, setSelectedYear] = useState(cards[0].year);
  const dropdown = useDropdown();
  const refreshControl = useRefreshControl({
    refreshing,
    onRefresh,
    enabled: !dropdown.open,
  });
  // Depois de atualizar, o ano escolhido pode não existir mais: volta para o mais recente.
  const card = cards.find(item => item.year === selectedYear) ?? cards[0];

  function selectYear(key: string) {
    setSelectedYear(Number(key));
    dropdown.close();
  }

  return (
    <Box flex={1} onLayout={dropdown.onAreaLayout}>
      <ScrollView
        {...dropdown.scrollProps}
        testID="report-card-scroll"
        refreshControl={refreshControl}
        contentContainerStyle={styles.content}
      >
        <SectionTitle>BOLETIM</SectionTitle>
        {refreshFailed && <RefreshFailedMessage />}
        <DropdownTrigger
          ref={dropdown.triggerRef}
          label={formatYearLabel(card)}
          accessibilityLabel={`Ano do boletim: ${formatYearLabel(card)}`}
          open={dropdown.open}
          onPress={dropdown.toggle}
          onLayout={dropdown.onTriggerLayout}
          marginTop={16}
          inset={16}
          padding={12}
        />

        {/* A chave recomeça os trimestres, todos fechados, a cada ano escolhido. */}
        {card.terms.length === 0 ? (
          <Box key={card.year} marginTop={80}>
            <EmptyMessage>
              Este ano ainda não tem trimestres lançados.
            </EmptyMessage>
          </Box>
        ) : (
          <Box key={card.year} marginTop={16} marginHorizontal={16} gap={16}>
            {card.terms.map((term, index) => (
              <Animated.View
                key={term.number}
                entering={FadeInDown.delay(index * STEP_MS).duration(ENTER_MS)}
                // O que está abaixo desliza quando um trimestre abre ou fecha.
                layout={LinearTransition}
              >
                <TermSection term={term} />
              </Animated.View>
            ))}
          </Box>
        )}
      </ScrollView>

      {dropdown.open && (
        <DropdownList
          options={cards.map(item => ({
            key: String(item.year),
            label: formatYearLabel(item),
          }))}
          selectedKey={String(card.year)}
          top={dropdown.listTop}
          maxHeight={dropdown.listMaxHeight}
          inset={16}
          rowPadding={18}
          endPadding={8}
          dismissLabel="Fechar a lista de anos"
          onSelect={selectYear}
          onDismiss={dropdown.close}
        />
      )}
    </Box>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: theme.spacing[28] },
});
