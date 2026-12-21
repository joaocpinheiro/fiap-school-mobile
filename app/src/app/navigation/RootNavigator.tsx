import { useTheme } from '@shopify/restyle';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  type Theme as NavigationTheme,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useMemo } from 'react';
import { useReducedMotion } from 'react-native-reanimated';
import { SignInScreen } from '../../features/auth/SignInScreen';
import { StudentPickerScreen } from '../../features/students/StudentPickerScreen';
import { useSession } from '../../shared/session';
import { useColorMode, type Theme } from '../../shared/theme';
import { Box } from '../../shared/ui';
import { MainTabs } from './MainTabs';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * A sessão decide quais telas existem. Sem login, a área autenticada nem é registrada,
 * então o botão voltar ou um link nunca chegam até ela.
 */
export function RootNavigator() {
  const { session } = useSession();
  // O "reduzir movimento" do sistema vale para o Reanimated, mas não para a troca de telas.
  const reduceMotion = useReducedMotion();
  const { colors } = useTheme<Theme>();
  const mode = useColorMode();
  // Sem isto, a troca de telas mostraria o fundo padrão da navegação por um instante.
  const navigationTheme = useMemo<NavigationTheme>(() => {
    const base = mode === 'dark' ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        background: colors.background,
        card: colors.surface,
        primary: colors.primary,
        text: colors.text,
      },
    };
  }, [mode, colors]);

  if (session.status === 'restoring') {
    return <Box flex={1} backgroundColor="background" />;
  }

  return (
    // Na troca de telas, o que está atrás aparece por um instante. Sem este fundo, seria o da janela
    // do Android, que tem o logo da abertura.
    <Box flex={1} backgroundColor="background">
      <NavigationContainer theme={navigationTheme}>
        <Stack.Navigator
          screenOptions={{ headerShown: false, animation: 'fade' }}
        >
          {session.status === 'signedIn' ? (
            <>
              <Stack.Screen name="Main" component={MainTabs} />
              <Stack.Screen
                name="StudentPicker"
                component={StudentPickerScreen}
                options={{
                  presentation: 'fullScreenModal',
                  animation: reduceMotion ? 'none' : 'slide_from_bottom',
                }}
              />
            </>
          ) : (
            <Stack.Screen name="SignIn" component={SignInScreen} />
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </Box>
  );
}
