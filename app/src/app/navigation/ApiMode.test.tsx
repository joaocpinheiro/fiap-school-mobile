import { createApiClient } from '../../shared/data/api/apiClient';
import { createApiGuardianRepository } from '../../shared/data/api/apiGuardianRepository';
import type { SessionStorage, StoredSession } from '../../shared/session';
import {
  createFakeApi,
  createMemoryTokenStorage,
  FAKE_BASE_URL,
} from '../../../test/fakeApi';
import {
  renderWithProviders,
  screen,
  userEvent,
  waitFor,
} from '../../../test/test-utils';
import { RootNavigator } from './RootNavigator';

/** O app no modo API: telas, sessão e repositório de verdade; só a rede é falsa. */
function createApp() {
  const api = createFakeApi();
  const tokens = createMemoryTokenStorage();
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
  const repository = createApiGuardianRepository({
    client: createApiClient({ baseUrl: FAKE_BASE_URL, fetch: api.fetch }),
    tokens,
  });

  return {
    api,
    tokens,
    storage,
    repository,
    open: () => renderWithProviders(<RootNavigator />, { repository, storage }),
    /** Fecha e abre o app de novo, com o que ficou salvo no aparelho. */
    async reopen() {
      await screen.unmount();
      await renderWithProviders(<RootNavigator />, { repository, storage });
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

test('CA-08: entra pela API e vê as aulas, como no modo JSON', async () => {
  const app = createApp();
  await app.open();

  const user = await signInOnScreen('96929456004', '123456');
  await user.press(await screen.findByRole('button', { name: 'Fechar' }));

  expect(await screen.findByText('Olá, GUSTAVO')).toBeOnTheScreen();
  expect(await screen.findByText('Matemática I')).toBeOnTheScreen();
});

test('CA-09: API desligada no login mostra "Não foi possível entrar agora"', async () => {
  const app = createApp();
  app.api.state.online = false;
  await app.open();

  await signInOnScreen('50879567007', '987654');

  expect(
    await screen.findByText(/Não foi possível entrar agora/),
  ).toBeOnTheScreen();
  expect(screen.queryByText(/CPF ou senha/)).not.toBeOnTheScreen();
});

test.each([
  [
    'nas aulas',
    '/schedule',
    'Agenda',
    'Não foi possível carregar as aulas. Pode tentar novamente?',
  ],
  [
    'no boletim',
    '/report-cards',
    'Boletim',
    'Não foi possível carregar o boletim. Pode tentar novamente?',
  ],
])(
  'CA-09: API fora do ar %s mostra o erro, e TENTAR DE NOVO carrega',
  async (_name, route, tab, message) => {
    const app = createApp();
    app.api.state.unreachable = path => path.endsWith(route);
    await app.open();
    const user = await signInOnScreen('50879567007', '987654');
    await user.press(await screen.findByRole('tab', { name: tab }));

    expect(await screen.findByText(message)).toBeOnTheScreen();

    app.api.state.unreachable = null;
    await user.press(screen.getByRole('button', { name: 'TENTAR DE NOVO' }));

    await waitFor(() =>
      expect(screen.queryByText(message)).not.toBeOnTheScreen(),
    );
    expect(
      app.api.state.calls.filter(call => call.path.endsWith(route)).length,
    ).toBeGreaterThan(0);
  },
);

test('CA-10: reabrir com o token válido continua logado, com o último aluno', async () => {
  const app = createApp();
  await app.open();
  await signInOnScreen('50879567007', '987654');
  await screen.findByText('Olá, ADELAIDE');

  await app.reopen();

  expect(await screen.findByText('Olá, ADELAIDE')).toBeOnTheScreen();
  expect(screen.getByText('BIANCA')).toBeOnTheScreen();
});

test('CA-10: token recusado ao reabrir leva ao login', async () => {
  const app = createApp();
  await app.open();
  await signInOnScreen('50879567007', '987654');
  await screen.findByText('Olá, ADELAIDE');

  // O servidor reiniciou: todos os tokens foram esquecidos.
  app.api.sessions.clear();
  await app.reopen();

  expect(await screen.findByLabelText('CPF')).toBeOnTheScreen();
});

test('CA-11: API desligada ao reabrir mostra o login, sem apagar a sessão', async () => {
  const app = createApp();
  await app.open();
  await signInOnScreen('50879567007', '987654');
  await screen.findByText('Olá, ADELAIDE');

  app.api.state.online = false;
  await app.reopen();

  expect(await screen.findByLabelText('CPF')).toBeOnTheScreen();
  expect(await app.storage.load()).not.toBeNull();
  expect(await app.tokens.load()).not.toBeNull();

  app.api.state.online = true;
  await app.reopen();

  expect(await screen.findByText('Olá, ADELAIDE')).toBeOnTheScreen();
});

test('CA-12: SAIR com a API desligada apaga o token e volta ao login', async () => {
  const app = createApp();
  await app.open();
  const user = await signInOnScreen('50879567007', '987654');
  await screen.findByText('Olá, ADELAIDE');

  app.api.state.online = false;
  await user.press(screen.getByRole('button', { name: 'Sair' }));

  expect(await screen.findByLabelText('CPF')).toBeOnTheScreen();
  expect(await app.tokens.load()).toBeNull();
  expect(await app.storage.load()).toBeNull();
});
