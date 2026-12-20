import { Pressable, StyleSheet } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { theme } from '../theme';
import { Box, Text } from './base';
import { ErrorMessage } from './ErrorMessage';

type Props = {
  message: string;
  onRetry: () => void;
};

/** Erro de uma tela com dados: diz o que houve e deixa tentar de novo. Surge suavemente. */
export function ErrorState({ message, onRetry }: Props) {
  return (
    <Animated.View entering={FadeIn}>
      <Box alignItems="center" gap={24} paddingHorizontal={40}>
        <ErrorMessage>{message}</ErrorMessage>
        <Pressable
          accessibilityRole="button"
          onPress={onRetry}
          style={styles.button}
        >
          <Text variant="button">TENTAR DE NOVO</Text>
        </Pressable>
      </Box>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    paddingHorizontal: theme.spacing[24],
    borderRadius: theme.borderRadii[8],
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
