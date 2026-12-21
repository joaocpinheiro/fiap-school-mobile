import { createFirebaseGuardianRepository } from '../../shared/data/firebase/firebaseGuardianRepository';
import type { SessionStorage, StoredSession } from '../../shared/session';
import { createFakeFirebase } from '../../../test/fakeFirebase';
import {
  renderWithProviders,
  screen,
  userEvent,
  waitFor,
} from '../../../test/test-utils';
import { RootNavigator } from './RootNavigator';

/** O app no modo Firebase: telas, sessão e repositório de verdade; só o Firebase é falso. */
function createApp() {
  const firebase = createFakeFirebase();
  let stored: StoredSession | null = null;
  const storage: SessionStorage = {
    load: async () => stored,
    save: async session => {
      stored = session;
    },
    clear: async () => {
      stored = null;
    },
  };
  const repository = createFirebaseGuardianRepository({
    gateway: firebase.gateway,
  });
  const render = () =>
    renderWithProviders(<RootNavigator />, { repository, storage });

  return {
    firebase,
    stored: () => stored,
    open: render,
    /** Fecha e abre o app de novo, com o que ficou salvo no aparelho. */
    async reopen() {
      await screen.unmount();
      await render();
    },
  };
}

async function signInOnScreen(cpf: string, password: string) {
  const user = userEvent.setup();
  await user.type(await screen.findByLabelText('CPF'), cpf);
  await user.type(screen.getByLabelText('SENHA'), password);
  await user.press(screen.getByRole('button', { name: 'FAZER LOGIN' }));
  return user;
}

test('CA-04: entra pelo Firebase e vê as aulas e o boletim, como no modo JSON', async () => {
  const app = createApp();
  await app.open();

  const user = await signInOnScreen('96929456004', '123456');
  await user.press(await screen.findByRole('button', { name: 'Fechar' }));

  expect(await screen.findByText('Olá, GUSTAVO')).toBeOnTheScreen();
  expect(await screen.findByText('Matemática I')).toBeOnTheScreen();

  await user.press(screen.getByRole('tab', { name: 'Boletim' }));
  expect(screen.getByRole('header', { name: 'BOLETIM' })).toBeOnTheScreen();
});

test('CA-05: senha errada mostra "Usuário ou senha inválida"', async () => {
  const app = createApp();
  await app.open();

  await signInOnScreen('96929456004', 'errada');

  expect(
    await screen.findByText(/Usuário ou senha inválida/),
  ).toBeOnTheScreen();
});

test('CA-07: sem internet, o login mostra "Não foi possível entrar agora"', async () => {
  const app = createApp();
  app.firebase.state.online = false;
  await app.open();

  await signInOnScreen('50879567007', '987654');

  expect(
    await screen.findByText(/Não foi possível entrar agora/),
  ).toBeOnTheScreen();
  expect(screen.queryByText(/Usuário ou senha/)).not.toBeOnTheScreen();
});

test.each([
  [
    'nas aulas',
    1, // a do login; a agenda abre logo depois e já falha
    'Agenda',
    'Não foi possível carregar as aulas. Pode tentar novamente?',
  ],
  [
    'no boletim',
    2, // a do login e a da agenda
    'Boletim',
    'Não foi possível carregar o boletim. Pode tentar novamente?',
  ],
])(
  'CA-07: sem internet %s, mostra o erro, e TENTAR DE NOVO carrega com a internet de volta',
  async (_name, readsBeforeOffline, tab, message) => {
    const app = createApp();
    app.firebase.state.offlineAfterReads = readsBeforeOffline;
    await app.open();
    const user = await signInOnScreen('50879567007', '987654');
    await user.press(await screen.findByRole('tab', { name: tab }));

    expect(await screen.findByText(message)).toBeOnTheScreen();

    app.firebase.state.offlineAfterReads = null;
    app.firebase.state.online = true;
    await user.press(screen.getByRole('button', { name: 'TENTAR DE NOVO' }));

    await waitFor(() =>
      expect(screen.queryByText(message)).not.toBeOnTheScreen(),
    );
  },
);

test('CA-08: reabrir continua logado, com o último aluno', async () => {
  const app = createApp();
  await app.open();
  const user = await signInOnScreen('96929456004', '123456');
  await user.press(
    await screen.findByRole('button', {
      name: 'Joana da Silva, 2EM - RM 12568 - Matutino',
    }),
  );
  expect(await screen.findByText('JOANA')).toBeOnTheScreen();

  await app.reopen();

  expect(await screen.findByText('Olá, GUSTAVO')).toBeOnTheScreen();
  expect(screen.getByText('JOANA')).toBeOnTheScreen();
});

test('CA-09: reabrir sem internet mostra o login sem apagar a sessão; com a internet, volta às aulas', async () => {
  const app = createApp();
  await app.open();
  await signInOnScreen('50879567007', '987654');
  await screen.findByText('Olá, ADELAIDE');

  app.firebase.state.online = false;
  await app.reopen();
  expect(
    await screen.findByRole('button', { name: 'FAZER LOGIN' }),
  ).toBeOnTheScreen();
  expect(app.stored()).not.toBeNull();

  app.firebase.state.online = true;
  await app.reopen();
  expect(await screen.findByText('Olá, ADELAIDE')).toBeOnTheScreen();
});

test('CA-10: SAIR sem internet encerra a sessão do Firebase e a do app', async () => {
  const app = createApp();
  await app.open();
  const user = await signInOnScreen('50879567007', '987654');
  await screen.findByText('Olá, ADELAIDE');
  app.firebase.state.online = false;

  await user.press(screen.getByRole('button', { name: 'Sair' }));

  expect(
    await screen.findByRole('button', { name: 'FAZER LOGIN' }),
  ).toBeOnTheScreen();
  expect(app.firebase.state.currentUid).toBeNull();
  expect(app.stored()).toBeNull();
});

test('CA-11: responsável sem alunos vê o mesmo estado vazio do modo JSON', async () => {
  const app = createApp();
  await app.open();

  await signInOnScreen('00000000000', '123456');

  expect(await screen.findByText('Olá, MARINA')).toBeOnTheScreen();
  expect(
    screen.getByText('Este responsável ainda não tem alunos vinculados.'),
  ).toBeOnTheScreen();
});
