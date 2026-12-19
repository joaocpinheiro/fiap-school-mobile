import Animated, { FadeIn } from 'react-native-reanimated';
import { Text } from './base';

/** Explica por que uma tela não tem o que mostrar. Surge suavemente. */
export function EmptyMessage({ children }: { children: string }) {
  return (
    <Animated.View entering={FadeIn}>
      <Text textAlign="center" paddingHorizontal={40}>
        {children}
      </Text>
    </Animated.View>
  );
}
