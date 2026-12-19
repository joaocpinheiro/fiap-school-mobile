import {
  DarkTheme,
  NavigationContainer,
  type Theme as NavigationTheme,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SignInScreen } from '../../features/auth/SignInScreen';
import { ScheduleScreen } from '../../features/schedule/ScheduleScreen';
import { useSession } from '../../shared/session';
import { theme } from '../../shared/theme';
import { Box } from '../../shared/ui';

export type RootStackParamList = {
  SignIn: undefined;
  Schedule: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

// Sem isto, a troca de telas mostraria o fundo padrão da navegação por um instante.
const navigationTheme: NavigationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: theme.colors.background,
    card: theme.colors.surface,
    primary: theme.colors.primary,
    text: theme.colors.text,
  },
};

/**
 * A sessão decide quais telas existem. Sem login, a área autenticada nem é registrada,
 * então o botão voltar ou um link nunca chegam até ela.
 */
export function RootNavigator() {
  const { session } = useSession();

  if (session.status === 'restoring') {
    return <Box flex={1} backgroundColor="background" />;
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator
        screenOptions={{ headerShown: false, animation: 'fade' }}
      >
        {session.status === 'signedIn' ? (
          <Stack.Screen name="Schedule" component={ScheduleScreen} />
        ) : (
          <Stack.Screen name="SignIn" component={SignInScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
