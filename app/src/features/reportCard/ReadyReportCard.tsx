import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import type { ReportCard } from '../../shared/data';
import { theme } from '../../shared/theme';
import { Box, SectionTitle } from '../../shared/ui';
import { TermSection } from './components/TermSection';

type Props = {
  /** Nunca vazia: sem boletim, a tela mostra a mensagem de boletim vazio. */
  cards: ReportCard[];
};

/** Boletim carregado: o ano mais recente e os trimestres dele. */
export function ReadyReportCard({ cards }: Props) {
  const [selectedYear] = useState(cards[0].year);
  const card = cards.find(item => item.year === selectedYear) ?? cards[0];

  return (
    <Box flex={1}>
      <ScrollView contentContainerStyle={styles.content}>
        <SectionTitle>BOLETIM</SectionTitle>
        <Box key={card.year} marginTop={32} marginHorizontal={16} gap={16}>
          {card.terms.map(term => (
            <TermSection key={term.number} term={term} />
          ))}
        </Box>
      </ScrollView>
    </Box>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: theme.spacing[28] },
});
