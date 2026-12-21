import { ThemeProvider, useTheme } from '@shopify/restyle';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  ReduceMotion,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import {
  useSafeAreaFrame,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';
import { useSession } from '../../shared/session';
import { darkTheme, type Theme } from '../../shared/theme';
import { Logo, logoSizes } from '../../shared/ui';
import { logoDestination } from './logoDestination';

// Tudo termina em 1 segundo, o limite que o Android recomenda para uma abertura animada.
const SLIDE = { delay: 0, duration: 350 };
const OPEN = { delay: 100, duration: 350 };
const MOVE = { delay: 500, duration: 400 };
const REVEAL = { delay: 650, duration: 350 };
const EASING = Easing.bezier(0.2, 0.8, 0.2, 1);

const { width: LOGO_WIDTH, height: LOGO_HEIGHT } = logoSizes.large;
// A splash nativa mostra só "FIAP", com 182 de largura, no meio da tela. No logo inteiro, "FIAP" fica
// à esquerda: esta é a distância entre os dois lugares.
const NATIVE_FIAP_WIDTH = 182;
const FIAP_OFFSET = (LOGO_WIDTH - NATIVE_FIAP_WIDTH) / 2;
// A faixa "SCHOOL" ocupa o fim do logo, daqui até a borda direita.
const SCHOOL_LEFT = 205;
const SCHOOL_WIDTH = LOGO_WIDTH - SCHOOL_LEFT;

/**
 * Continua a splash nativa, do mesmo ponto e do mesmo tamanho: "FIAP" desliza, "SCHOOL" se abre e o
 * logo vai para o lugar dele na tela que aparece. Começa assim que a sessão é conhecida, sem segurar
 * o app, e não recebe toques nem é lida pelo leitor de tela.
 */
export function SplashOverlay() {
  // A abertura é sempre escura, como a splash nativa, que não sabe do tema escolhido (spec 010).
  // Só o remendo que esconde o logo da tela de baixo usa o fundo dela, que pode ser o claro.
  const { colors } = useTheme<Theme>();
  const cover = { backgroundColor: darkTheme.colors.background };
  const patch = { backgroundColor: colors.background };
  const { session } = useSession();
  const frame = useSafeAreaFrame();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const [finished, setFinished] = useState(false);
  // O destino é decidido uma vez: entrar ou sair durante a animação não muda o caminho do logo.
  const [signedIn, setSignedIn] = useState<boolean | null>(null);

  const still = reduceMotion ? 1 : 0;
  const slide = useSharedValue(still);
  const open = useSharedValue(still);
  const move = useSharedValue(0);
  const reveal = useSharedValue(0);

  if (signedIn === null && session.status !== 'restoring') {
    setSignedIn(session.status === 'signedIn');
  }
  const started = signedIn !== null;

  useEffect(() => {
    if (!started) {
      return;
    }
    if (!reduceMotion) {
      const run = ({ delay, duration }: typeof SLIDE) =>
        withDelay(delay, withTiming(1, { duration, easing: EASING }));
      slide.value = run(SLIDE);
      open.value = run(OPEN);
      move.value = run(MOVE);
    }
    // Só a opacidade muda aqui, então vale também com "reduzir movimento": sem isso, o logo
    // sumiria de uma vez.
    reveal.value = withDelay(
      REVEAL.delay,
      withTiming(
        1,
        { duration: REVEAL.duration, reduceMotion: ReduceMotion.Never },
        () => scheduleOnRN(setFinished, true),
      ),
      ReduceMotion.Never,
    );
  }, [started, reduceMotion, slide, open, move, reveal]);

  const destination = logoDestination(signedIn === true, {
    width: frame.width,
    height: frame.height,
    topInset: insets.top,
  });

  const coverStyle = useAnimatedStyle(() => ({ opacity: 1 - reveal.value }));
  // Com "reduzir movimento", o logo fica no meio e some junto com o fundo.
  const logoStyle = useAnimatedStyle(() => ({
    opacity: reduceMotion ? 1 - reveal.value : 1,
    transform: [
      { translateX: move.value * destination.translateX },
      { translateY: move.value * destination.translateY },
      { scale: interpolate(move.value, [0, 1], [1, destination.scale]) },
    ],
  }));
  const fiapStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: (1 - slide.value) * FIAP_OFFSET }],
  }));
  // A janela anda para um lado e o conteúdo para o outro: "SCHOOL" fica parado e vai sendo descoberto.
  const windowStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: (open.value - 1) * SCHOOL_WIDTH }],
  }));
  const schoolStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: (1 - open.value) * SCHOOL_WIDTH }],
  }));

  if (finished) {
    return null;
  }

  return (
    <View
      testID="splash"
      aria-hidden
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, styles.center]}
    >
      <Animated.View
        testID="splash-background"
        style={[StyleSheet.absoluteFill, cover, coverStyle]}
      />
      {/* A tela de baixo já tem o logo dela: este remendo o esconde até o daqui chegar por cima. */}
      {!reduceMotion && (
        <View
          style={[
            styles.logo,
            patch,
            {
              transform: [
                { translateX: destination.translateX },
                { translateY: destination.translateY },
                { scale: destination.scale },
              ],
            },
          ]}
        />
      )}
      <ThemeProvider theme={darkTheme}>
        <Animated.View testID="splash-logo" style={[styles.logo, logoStyle]}>
          <Animated.View style={[StyleSheet.absoluteFill, fiapStyle]}>
            <Logo size="large" part="fiap" />
          </Animated.View>
          <Animated.View style={[styles.window, windowStyle]}>
            <Animated.View style={[styles.school, schoolStyle]}>
              <Logo size="large" part="school" />
            </Animated.View>
          </Animated.View>
        </Animated.View>
      </ThemeProvider>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  logo: {
    position: 'absolute',
    width: LOGO_WIDTH,
    height: LOGO_HEIGHT,
  },
  window: {
    position: 'absolute',
    left: SCHOOL_LEFT,
    width: SCHOOL_WIDTH,
    height: LOGO_HEIGHT,
    overflow: 'hidden',
  },
  school: { marginLeft: -SCHOOL_LEFT, width: LOGO_WIDTH },
});
