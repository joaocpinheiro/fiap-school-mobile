import { useTheme } from '@shopify/restyle';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import type { Student } from '../../../shared/data';
import { theme, type Theme } from '../../../shared/theme';
import { Box, Text } from '../../../shared/ui';

const BORDER_FADE_MS = 150;

type Props = {
  student: Student;
  selected: boolean;
  onPress: () => void;
};

/** Um aluno da lista de escolha. O cartão inteiro é o botão. */
export function StudentCard({ student, selected, onPress }: Props) {
  const { colors } = useTheme<Theme>();
  const fullName = `${student.firstName} ${student.lastName}`;
  const details = `${student.className} - RM ${student.rm} - ${student.period}`;

  return (
    <Pressable
      accessibilityRole="button"
      // Os dois textos viram uma frase só: no iPhone o botão é um elemento único para o E2E.
      accessibilityLabel={`${fullName}, ${details}`}
      accessibilityState={{ selected }}
      onPress={onPress}
    >
      <Box backgroundColor="card" borderRadius={8} padding={16} gap={18}>
        {/* Maiúsculas só no estilo: o leitor de tela lê o nome normal, sem soletrar. */}
        <Text variant="bodyMedium" textTransform="uppercase">
          {fullName}
        </Text>
        <Text>{details}</Text>

        {/* A borda de seleção é desenhada por cima, por dentro do cartão: não empurra os textos.
            Ela aparece e some suavemente; com "reduzir movimento", só troca. */}
        {selected && (
          <Animated.View
            pointerEvents="none"
            entering={FadeIn.duration(BORDER_FADE_MS)}
            exiting={FadeOut.duration(BORDER_FADE_MS)}
            style={[styles.border, { borderColor: colors.primary }]}
          />
        )}
      </Box>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  border: {
    ...StyleSheet.absoluteFill,
    borderRadius: theme.borderRadii[8],
    borderWidth: 1,
  },
});
