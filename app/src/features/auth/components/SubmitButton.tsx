import { useTheme } from '@shopify/restyle';
import { ActivityIndicator, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Theme } from '../../../shared/theme';
import { Box, Text } from '../../../shared/ui';
import { useKeyboardVisible } from '../../../shared/utils/useKeyboardVisible';

type Props = {
  label: string;
  loading: boolean;
  disabled: boolean;
  onPress: () => void;
};

/** Botão de largura total no pé da tela. A cor continua atrás da barra do sistema. */
export function SubmitButton({ label, loading, disabled, onPress }: Props) {
  const { colors } = useTheme<Theme>();
  const insets = useSafeAreaInsets();
  const keyboardVisible = useKeyboardVisible();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, busy: loading }}
      disabled={disabled}
      onPress={onPress}
    >
      <Box
        backgroundColor="primary"
        style={{ paddingBottom: keyboardVisible ? 0 : insets.bottom }}
      >
        <Box height={60} alignItems="center" justifyContent="center">
          {loading ? (
            <ActivityIndicator color={colors.textOnPrimary} />
          ) : (
            <Text
              variant="button"
              color={disabled ? 'textDisabled' : 'textOnPrimary'}
            >
              {label}
            </Text>
          )}
        </Box>
      </Box>
    </Pressable>
  );
}
