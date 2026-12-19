import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import type { ReportCard } from '../../shared/data';
import { theme } from '../../shared/theme';
import {
  Box,
  DropdownList,
  DropdownTrigger,
  SectionTitle,
  useDropdown,
} from '../../shared/ui';
import { TermSection } from './components/TermSection';
import { formatYearLabel } from './format';

type Props = {
  /** Nunca vazia, do ano mais novo para o mais antigo. Sem boletim, a tela mostra a mensagem. */
  cards: ReportCard[];
};

/** Boletim carregado: escolha do ano e os trimestres dele. Abre no ano mais recente. */
export function ReadyReportCard({ cards }: Props) {
  const [selectedYear, setSelectedYear] = useState(cards[0].year);
  const dropdown = useDropdown();
  const card = cards.find(item => item.year === selectedYear) ?? cards[0];

  function selectYear(key: string) {
    setSelectedYear(Number(key));
    dropdown.close();
  }

  return (
    <Box flex={1} onLayout={dropdown.onAreaLayout}>
      <ScrollView
        {...dropdown.scrollProps}
        contentContainerStyle={styles.content}
      >
        <SectionTitle>BOLETIM</SectionTitle>
        <DropdownTrigger
          label={formatYearLabel(card)}
          accessibilityLabel={`Ano do boletim: ${formatYearLabel(card)}`}
          open={dropdown.open}
          onPress={dropdown.toggle}
          onLayout={dropdown.onTriggerLayout}
          marginTop={16}
          inset={16}
        />

        {/* A chave recomeça os trimestres, todos fechados, a cada ano escolhido. */}
        <Box key={card.year} marginTop={16} marginHorizontal={16} gap={16}>
          {card.terms.map(term => (
            <TermSection key={term.number} term={term} />
          ))}
        </Box>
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
