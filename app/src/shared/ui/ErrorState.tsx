import { useTheme } from '@shopify/restyle';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { theme, type Theme } from '../theme';
import { Box, Text } from './base';
import { ErrorMessage } from './ErrorMessage';

type Props = {
  message: string;
  onRetry: () => void;
};

/** Erro de uma tela com dados: diz o que houve e deixa tentar de novo. Surge suavemente. */
export function ErrorState({ message, onRetry }: Props) {
  const { colors } = useTheme<Theme>();

  return (
    <Animated.View entering={FadeIn}>
      <Box alignItems="center" gap={24} paddingHorizontal={40}>
        <ErrorMessage>{message}</ErrorMessage>
        <Pressable
          accessibilityRole="button"
          onPress={onRetry}
          style={[styles.button, { backgroundColor: colors.primary }]}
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
    alignItems: 'center',
    justifyContent: 'center',
  },
});
