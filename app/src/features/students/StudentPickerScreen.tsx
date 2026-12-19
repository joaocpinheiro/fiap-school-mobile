import { useNavigation } from '@react-navigation/native';
import { useTheme } from '@shopify/restyle';
import { useEffect, useRef } from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSession } from '../../shared/session';
import { maxFontScale, theme, type Theme } from '../../shared/theme';
import { Box, CloseIcon, Text } from '../../shared/ui';
import { StudentCard } from './components/StudentCard';

/** Tempo para a pessoa ver a borda no cartão tocado antes de a tela descer. */
const CLOSE_DELAY_MS = 200;

// Título e cartões entram em sequência, de baixo para cima. Com "reduzir movimento" ligado no
// sistema, o Reanimated só mostra.
const ENTER_MS = 400;
const ENTER_STEP_MS = 100;

// Só o "X" e o texto são desenhados; a área de toque cresce para os lados.
const CLOSE_TOUCH_SLOP = { left: 8, right: 8 };

/**
 * Escolha do aluno. Abre por cima da área autenticada (não é uma aba do rodapé) e fecha de volta
 * para a tela em que a pessoa estava. Os alunos já vieram no login, então não há carregando,
 * erro nem lista vazia: a tela só abre quando há mais de um.
 */
export function StudentPickerScreen() {
  const { colors } = useTheme<Theme>();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { session, selectStudent } = useSession();
  const closing = useRef(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Se a tela sair antes (botão voltar do Android), o fechamento agendado não pode voltar de novo.
  useEffect(() => () => clearTimeout(closeTimer.current), []);

  if (session.status !== 'signedIn') {
    return null;
  }
  const { guardian, student } = session;

  function close() {
    if (closing.current) {
      return;
    }
    closing.current = true;
    navigation.goBack();
  }

  function choose(rm: number) {
    if (closing.current) {
      return;
    }
    // Quem já está selecionado não muda nada (só fecha). Os outros trocam, e a tela fecha depois
    // de a borda aparecer no cartão.
    selectStudent(rm);
    closing.current = true;
    closeTimer.current = setTimeout(() => navigation.goBack(), CLOSE_DELAY_MS);
  }

  return (
    <Box
      flex={1}
      backgroundColor="background"
      style={{ paddingTop: insets.top }}
    >
      {/* Título e cartões ficam no meio da altura, como no Figma. O 64 de cima e de baixo só afasta
          a rolagem do FECHAR em telas pequenas. */}
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.duration(ENTER_MS)}>
          <Text
            variant="title"
            textAlign="center"
            accessibilityRole="header"
            marginBottom={64}
          >
            {'Escolha o perfil\nque você quer visualizar'}
          </Text>
        </Animated.View>
        <Box gap={16}>
          {guardian.students.map((item, index) => (
            <Animated.View
              key={item.rm}
              entering={FadeInDown.delay(ENTER_STEP_MS * (index + 1)).duration(
                ENTER_MS,
              )}
            >
              <StudentCard
                student={item}
                selected={item.rm === student?.rm}
                onPress={() => choose(item.rm)}
              />
            </Animated.View>
          ))}
        </Box>
      </ScrollView>

      {/* Por cima da rolagem, com fundo, para o conteúdo não passar por baixo dele. */}
      <Box
        position="absolute"
        left={0}
        right={0}
        backgroundColor="background"
        style={[styles.closeRow, { top: insets.top }]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Fechar"
          onPress={close}
          hitSlop={CLOSE_TOUCH_SLOP}
          style={styles.close}
        >
          <Text variant="closeAction" maxFontSizeMultiplier={maxFontScale}>
            FECHAR
          </Text>
          <CloseIcon size={24} color={colors.primary} />
        </Pressable>
      </Box>
    </Box>
  );
}

const styles = StyleSheet.create({
  // O Figma põe o "X" a 16 do topo, e a área de toque de 48 fica centrada nele.
  closeRow: {
    height: 52,
    paddingTop: theme.spacing[4],
    paddingRight: theme.spacing[16],
    alignItems: 'flex-end',
  },
  close: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[8],
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: theme.spacing[16],
    paddingVertical: theme.spacing[64],
  },
});
