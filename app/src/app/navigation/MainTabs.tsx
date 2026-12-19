import {
  createBottomTabNavigator,
  type BottomTabBarProps,
} from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useEffect } from 'react';
import { useReducedMotion } from 'react-native-reanimated';
import { ReportCardScreen } from '../../features/reportCard/ReportCardScreen';
import { ScheduleScreen } from '../../features/schedule/ScheduleScreen';
import { useSession } from '../../shared/session';
import { AppHeader, Box } from '../../shared/ui';
import { BottomBar } from './BottomBar';
import type { RootStackParamList } from './types';

export type MainTabParamList = {
  Schedule: undefined;
  ReportCard: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

const renderBottomBar = (props: BottomTabBarProps) => <BottomBar {...props} />;

/**
 * Área autenticada: o cabeçalho fica fixo no alto e só o que está abaixo dele troca de aba.
 * Assim ele não pisca nem rola junto com a lista.
 */
export function MainTabs() {
  // O "reduzir movimento" do sistema vale para o Reanimated, mas não para a troca de abas.
  const reduceMotion = useReducedMotion();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { session, dismissStudentChoice } = useSession();
  const choicePending =
    session.status === 'signedIn' && session.studentChoicePending;

  // Depois de um login com mais de um aluno, a escolha abre sozinha por cima das aulas.
  useEffect(() => {
    if (choicePending) {
      navigation.navigate('StudentPicker');
      dismissStudentChoice();
    }
  }, [choicePending, navigation, dismissStudentChoice]);

  return (
    <Box flex={1} backgroundColor="background">
      <AppHeader onSwitchStudent={() => navigation.navigate('StudentPicker')} />
      <Box flex={1}>
        <Tab.Navigator
          tabBar={renderBottomBar}
          screenOptions={{
            headerShown: false,
            animation: reduceMotion ? 'none' : 'fade',
          }}
        >
          <Tab.Screen name="Schedule" component={ScheduleScreen} />
          <Tab.Screen name="ReportCard" component={ReportCardScreen} />
        </Tab.Navigator>
      </Box>
    </Box>
  );
}
