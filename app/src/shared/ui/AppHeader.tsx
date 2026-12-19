import { useTheme } from '@shopify/restyle';
import { Alert, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSession } from '../session';
import type { Theme } from '../theme';
import { Box, Text } from './base';
import { SignOutIcon } from './icons';
import { Logo } from './Logo';

/** Cabeçalho das telas autenticadas: responsável, aluno selecionado e logout. */
export function AppHeader() {
  const { colors } = useTheme<Theme>();
  const insets = useSafeAreaInsets();
  const { session, signOut } = useSession();

  if (session.status !== 'signedIn') {
    return null;
  }
  const { guardian, student } = session;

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
        <Logo width={100} height={16} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sair"
          onPress={handleSignOut}
          style={styles.action}
        >
          <Text variant="caption">SAIR</Text>
          <SignOutIcon size={10} color={colors.text} />
        </Pressable>
      </Box>

      <Box alignItems="center" marginTop={16} paddingHorizontal={16}>
        <Text variant="title" textAlign="center">
          Olá,{' '}
          <Text variant="titleStrong">{guardian.firstName.toUpperCase()}</Text>
        </Text>
      </Box>

      {student && (
        <Box alignItems="center" marginTop={36} paddingHorizontal={16} gap={8}>
          <Text variant="bodyMedium">{student.firstName.toUpperCase()}</Text>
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
    minWidth: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
  },
});
