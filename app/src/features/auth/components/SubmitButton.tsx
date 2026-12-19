import { useTheme } from '@shopify/restyle';
import { ActivityIndicator, Pressable } from 'react-native';
import Animated, {
  FadeIn,
  interpolateColor,
  useAnimatedStyle,
  useDerivedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Theme } from '../../../shared/theme';
import { Box } from '../../../shared/ui';
import { useKeyboardVisible } from '../../../shared/utils/useKeyboardVisible';

type Props = {
  label: string;
  loading: boolean;
  disabled: boolean;
  onPress: () => void;
};

/** Botão de largura total no pé da tela. A cor continua atrás da barra do sistema. */
export function SubmitButton({ label, loading, disabled, onPress }: Props) {
  const { colors, textVariants } = useTheme<Theme>();
  const insets = useSafeAreaInsets();
  const keyboardVisible = useKeyboardVisible();
  const paddingBottom = keyboardVisible ? 0 : insets.bottom;

  // 0 = desativado, 1 = liberado: o texto escurece e cresce de leve quando o formulário fica completo.
  const progress = useDerivedValue(() => withTiming(disabled ? 0 : 1));
  const labelStyle = useAnimatedStyle(() => ({
    color: interpolateColor(
      progress.value,
      [0, 1],
      [colors.textDisabled, colors.textOnPrimary],
    ),
    transform: [{ scale: 0.96 + progress.value * 0.04 }],
  }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, busy: loading }}
      disabled={disabled}
      onPress={onPress}
    >
      <Box backgroundColor="primary" style={{ paddingBottom }}>
        <Box height={60} alignItems="center" justifyContent="center">
          {loading ? (
            <Animated.View entering={FadeIn}>
              <ActivityIndicator color={colors.textOnPrimary} />
            </Animated.View>
          ) : (
            <Animated.Text
              style={[
                {
                  fontFamily: textVariants.button.fontFamily,
                  fontSize: textVariants.button.fontSize,
                },
                labelStyle,
              ]}
            >
              {label}
            </Animated.Text>
          )}
        </Box>
      </Box>
    </Pressable>
  );
}
