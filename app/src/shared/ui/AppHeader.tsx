import { useTheme } from '@shopify/restyle';
import { Alert, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSession } from '../session';
import { useColorMode, useToggleColorMode, type Theme } from '../theme';
import { Box, Text } from './base';
import { MoonIcon, SignOutIcon, SunIcon } from './icons';
import { Logo } from './Logo';

// Em 320 de largura, com as duas ações, "TROCAR PERFIL" encosta no logo se o texto crescer mais que
// isto (medido no emulador com a fonte do sistema em 1,3×).
const ACTION_MAX_FONT_SCALE = 1.1;

// O texto do Figma é pequeno e as duas ações ficam a 24 uma da outra. A área de toque cresce para
// os lados sem mexer no desenho: 4 de cada lado deixa o "SAIR" com cerca de 48 de largura.
const TOUCH_SLOP = { left: 4, right: 4 };

// Ícone do tema do tamanho do texto das ações (spec 010). O toque cresce para os lados sem mudar o
// desenho: 16 + 16 + 12 = 44 de largura, sem chegar ao toque do vizinho, que está a 24.
const THEME_ICON_SIZE = 16;
const THEME_TOUCH_SLOP = { left: 16, right: 12 };
/**
 * Alterna entre o tema escuro e o claro. Mostra o tema em uso (lua no escuro, sol no claro), e o
 * leitor de tela diz o que o toque faz: "Mudar para o tema claro" ou "Mudar para o tema escuro".
 */
function ThemeButton() {
  const { colors } = useTheme<Theme>();
  const mode = useColorMode();
  const toggle = useToggleColorMode();
  const Icon = mode === 'light' ? SunIcon : MoonIcon;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        mode === 'light'
          ? 'Mudar para o tema escuro'
          : 'Mudar para o tema claro'
      }
      onPress={toggle}
      hitSlop={THEME_TOUCH_SLOP}
      style={styles.action}
    >
      <Icon size={THEME_ICON_SIZE} color={colors.text} />
    </Pressable>
  );
}

type Props = {
  /**
   * Abre a tela de escolha do aluno. O cabeçalho só avisa do toque, porque `shared` não conhece as
   * telas do app. Sem esta ação, ou com um aluno só, "TROCAR PERFIL" não aparece.
   */
  onSwitchStudent?: () => void;
};

/** Cabeçalho das telas autenticadas: responsável, aluno selecionado, troca de perfil e logout. */
export function AppHeader({ onSwitchStudent }: Props) {
  const { colors } = useTheme<Theme>();
  const insets = useSafeAreaInsets();
  const { session, signOut } = useSession();

  if (session.status !== 'signedIn') {
    return null;
  }
  const { guardian, student } = session;
  const canSwitchStudent = onSwitchStudent && guardian.students.length > 1;

  async function handleSignOut() {
    try {
      await signOut();
    } catch {
      Alert.alert('Não foi possível sair', 'Tente novamente.');
    }
  }

  return (
    <Box style={{ paddingTop: insets.top }}>
      <Box
        height={48}
        paddingHorizontal={16}
        flexDirection="row"
        alignItems="center"
        justifyContent="space-between"
      >
        <Logo size="small" />
        {/* 24 entre as duas ações, como no Figma. */}
        <Box flexDirection="row" alignItems="center" gap={24}>
          <ThemeButton />
          {canSwitchStudent && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Trocar perfil"
              onPress={onSwitchStudent}
              hitSlop={TOUCH_SLOP}
              style={styles.action}
            >
              <Text
                variant="caption"
                maxFontSizeMultiplier={ACTION_MAX_FONT_SCALE}
              >
                TROCAR PERFIL
              </Text>
            </Pressable>
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Sair"
            onPress={handleSignOut}
            hitSlop={TOUCH_SLOP}
            style={styles.action}
          >
            <Text
              variant="caption"
              maxFontSizeMultiplier={ACTION_MAX_FONT_SCALE}
            >
              SAIR
            </Text>
            <SignOutIcon size={10} color={colors.text} />
          </Pressable>
        </Box>
      </Box>

      <Box alignItems="center" marginTop={16} paddingHorizontal={16}>
        <Text variant="title" textAlign="center">
          Olá,{' '}
          <Text variant="titleStrong">{guardian.firstName.toUpperCase()}</Text>
        </Text>
      </Box>

      {student && (
        <Box alignItems="center" marginTop={36} paddingHorizontal={16} gap={8}>
          <Text variant="bodyMedium" textAlign="center">
            {student.firstName.toUpperCase()}
          </Text>
          <Text textAlign="center">
            {`${student.className} - RM ${student.rm} - ${student.period}`}
          </Text>
        </Box>
      )}
    </Box>
  );
}

const styles = StyleSheet.create({
  // Altura de toque de 48, mesmo com o texto pequeno do layout.
  action: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
});
