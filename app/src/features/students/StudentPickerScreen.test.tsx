import { NavigationContainer, useNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Pressable } from 'react-native';
import { createJsonGuardianRepository } from '../../shared/data/guardianRepository';
import guardians from '../../shared/data/guardians.json';
import { useSession } from '../../shared/session';
import type { SessionStorage, StoredSession } from '../../shared/session';
import { Text } from '../../shared/ui';
import {
  renderWithProviders,
  screen,
  userEvent,
  waitFor,
} from '../../../test/test-utils';
import { StudentPickerScreen } from './StudentPickerScreen';

const repository = createJsonGuardianRepository(guardians, 0);
const Stack = createNativeStackNavigator();

/** A tela que fica por baixo: mostra o aluno da sessão e abre a escolha, como o app faz. */
function Home() {
  const navigation = useNavigation<{ navigate(name: string): void }>();
  const { session } = useSession();
  const student = session.status === 'signedIn' ? session.student : null;

  return (
    <>
      <Text>{`Aluno atual: ${student?.firstName}`}</Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => navigation.navigate('StudentPicker')}
      >
        <Text>Abrir escolha</Text>
      </Pressable>
    </>
  );
}

function createStorage(studentRm: number) {
  let stored: StoredSession | null = { guardianId: '1', studentRm };
  return {
    load: jest.fn(async () => stored),
    save: jest.fn(async (session: StoredSession) => {
      stored = session;
    }),
    clear: jest.fn(async () => {
      stored = null;
    }),
  } satisfies SessionStorage;
}

async function openPicker(studentRm = 12567) {
  const storage = createStorage(studentRm);
  const user = userEvent.setup();
  await renderWithProviders(
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Home" component={Home} />
        <Stack.Screen name="StudentPicker" component={StudentPickerScreen} />
      </Stack.Navigator>
    </NavigationContainer>,
    { repository, storage },
  );
  await user.press(await screen.findByText('Abrir escolha'));
  await screen.findByText('FECHAR');
  return { user, storage };
}

const rafael = () =>
  screen.getByRole('button', {
    name: 'Rafael da Silva, 7EF - RM 12567 - Matutino',
  });
const joana = () =>
  screen.getByRole('button', {
    name: 'Joana da Silva, 2EM - RM 12568 - Matutino',
  });

test('CA-04: mostra o nome completo, a turma, o RM e o período de cada aluno', async () => {
  await openPicker();

  expect(
    screen.getByRole('header', {
      name: 'Escolha o perfil que você quer visualizar',
    }),
  ).toBeOnTheScreen();
  expect(screen.getByText('Rafael da Silva')).toBeOnTheScreen();
  expect(screen.getByText('7EF - RM 12567 - Matutino')).toBeOnTheScreen();
  expect(screen.getByText('Joana da Silva')).toBeOnTheScreen();
  expect(screen.getByText('2EM - RM 12568 - Matutino')).toBeOnTheScreen();
});

test('CA-01: o aluno atual vem destacado', async () => {
  await openPicker(12567);

  expect(rafael()).toBeSelected();
  expect(joana()).not.toBeSelected();
});

test('CA-03: depois de trocar, a escolha abre destacando o aluno que estava selecionado', async () => {
  await openPicker(12568);

  expect(joana()).toBeSelected();
  expect(rafael()).not.toBeSelected();
});

test('CA-05: escolher outro aluno destaca o cartão, fecha a tela e troca o aluno', async () => {
  const { user, storage } = await openPicker(12567);

  await user.press(joana());

  expect(joana()).toBeSelected();
  await waitFor(() =>
    expect(screen.queryByText('FECHAR')).not.toBeOnTheScreen(),
  );
  expect(screen.getByText('Aluno atual: Joana')).toBeOnTheScreen();
  expect(storage.save).toHaveBeenCalledWith({
    guardianId: '1',
    studentRm: 12568,
  });
});

test('CA-06: tocar no aluno já destacado só fecha a tela', async () => {
  const { user, storage } = await openPicker(12567);

  await user.press(rafael());

  await waitFor(() =>
    expect(screen.queryByText('FECHAR')).not.toBeOnTheScreen(),
  );
  expect(screen.getByText('Aluno atual: Rafael')).toBeOnTheScreen();
  expect(storage.save).not.toHaveBeenCalled();
});

test('CA-07: FECHAR fecha a tela sem trocar o aluno', async () => {
  const { user, storage } = await openPicker(12567);

  await user.press(screen.getByRole('button', { name: 'Fechar' }));

  await waitFor(() =>
    expect(screen.queryByText('FECHAR')).not.toBeOnTheScreen(),
  );
  expect(screen.getByText('Aluno atual: Rafael')).toBeOnTheScreen();
  expect(storage.save).not.toHaveBeenCalled();
});

test('dois toques seguidos valem só o primeiro', async () => {
  const { user, storage } = await openPicker(12567);

  await user.press(joana());
  await user.press(rafael());

  await waitFor(() =>
    expect(screen.queryByText('FECHAR')).not.toBeOnTheScreen(),
  );
  expect(screen.getByText('Aluno atual: Joana')).toBeOnTheScreen();
  expect(storage.save).toHaveBeenCalledTimes(1);
});
