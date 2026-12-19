import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { Box, Text } from '../../../shared/ui';
import { NoClassesArt } from './NoClassesArt';

const ART_MS = 400;
const TEXT_DELAY_MS = 200;

/**
 * Dia sem aulas (fim de semana, feriado). A ilustração cresce um pouco ao entrar; com
 * "reduzir movimento" ligado no sistema, ela só aparece.
 */
export function EmptyDay() {
  return (
    <Box alignItems="center" marginTop={20}>
      <Animated.View
        entering={ZoomIn.duration(ART_MS).withInitialValues({
          transform: [{ scale: 0.9 }],
        })}
      >
        <NoClassesArt />
      </Animated.View>
      <Animated.View entering={FadeIn.delay(TEXT_DELAY_MS).duration(ART_MS)}>
        <Text variant="fieldLabel" textAlign="center" marginTop={20}>
          Sem aulas neste dia
        </Text>
      </Animated.View>
    </Box>
  );
}
