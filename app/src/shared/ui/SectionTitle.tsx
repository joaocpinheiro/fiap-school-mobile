import type { ReactNode } from 'react';
import { Text } from './base';

/** Título da tela ("AGENDA", "BOLETIM"): 64 abaixo do cabeçalho, como no Figma. */
export function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <Text
      variant="sectionTitle"
      accessibilityRole="header"
      textAlign="center"
      marginTop={64}
    >
      {children}
    </Text>
  );
}
