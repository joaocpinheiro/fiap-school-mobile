import { AccessibilityInfo } from 'react-native';
import { createJsonGuardianRepository } from '../../shared/data/guardianRepository';
import guardians from '../../shared/data/guardians.json';
import { maxFontScale } from '../../shared/theme';
import type { SessionStorage, StoredSession } from '../../shared/session';
import {
  act,
  renderWithProviders,
  screen,
  userEvent,
  waitFor,
} from '../../../test/test-utils';
import { RootNavigator } from './RootNavigator';

const repository = createJsonGuardianRepository(guardians, 0);

function createStorage(initial: StoredSession | null = null): SessionStorage {
  let stored = initial;
  return {
    load: async () => stored,
    save: async session => {
      stored = session;
    },
    clear: async () => {
      stored = null;
    },
  };
}

const openApp = (storage: SessionStorage) =>
  renderWithProviders(<RootNavigator />, { repository, storage });

test('CA-03 e CA-10: depois do login, mostra o cabeçalho com responsável e aluno', async () => {
  const user = userEvent.setup();
  await openApp(createStorage());

  await user.type(await screen.findByLabelText('CPF'), '96929456004');
  await user.type(screen.getByLabelText('SENHA'), '123456');
  await user.press(screen.getByRole('button', { name: 'FAZER LOGIN' }));

  // O Gustavo tem dois alunos: a escolha abre sozinha, e fechá-la fica com o primeiro (spec 005).
  await user.press(await screen.findByRole('button', { name: 'Fechar' }));

  expect(await screen.findByText('Olá, GUSTAVO')).toBeOnTheScreen();
  expect(screen.getByText('RAFAEL')).toBeOnTheScreen();
  expect(screen.getByText('7EF - RM 12567 - Matutino')).toBeOnTheScreen();
  expect(await screen.findByText('Matemática I')).toBeOnTheScreen();
});

test('CA-06: com sessão salva, abre direto na área autenticada', async () => {
  await openApp(createStorage({ guardianId: '2', studentRm: 13752 }));

  expect(await screen.findByText('Olá, ADELAIDE')).toBeOnTheScreen();
  expect(screen.queryByLabelText('CPF')).not.toBeOnTheScreen();
});

test('CA-07: sair volta ao login e não deixa sessão para a próxima abertura', async () => {
  const user = userEvent.setup();
  const storage = createStorage({ guardianId: '1', studentRm: 12567 });
  await openApp(storage);

  await user.press(await screen.findByRole('button', { name: 'Sair' }));

  expect(await screen.findByLabelText('CPF')).toBeOnTheScreen();
  expect(await storage.load()).toBeNull();
});

test('CA-08: sessão de um responsável que não existe mais abre o login', async () => {
  await openApp(createStorage({ guardianId: '999', studentRm: null }));

  expect(await screen.findByLabelText('CPF')).toBeOnTheScreen();
});

test('CA-01: depois do login, o rodapé abre na aba AGENDA', async () => {
  await openApp(createStorage({ guardianId: '1', studentRm: 12567 }));

  expect(await screen.findByRole('tab', { name: 'Agenda' })).toBeSelected();
  expect(screen.getByRole('tab', { name: 'Boletim' })).not.toBeSelected();
});

test('CA-10: o rodapé troca de tela e o cabeçalho continua no lugar', async () => {
  const user = userEvent.setup();
  await openApp(createStorage({ guardianId: '1', studentRm: 12567 }));

  await user.press(await screen.findByRole('tab', { name: 'Boletim' }));

  expect(screen.getByRole('header', { name: 'BOLETIM' })).toBeOnTheScreen();
  expect(screen.getByRole('tab', { name: 'Boletim' })).toBeSelected();
  expect(screen.getByText('Olá, GUSTAVO')).toBeOnTheScreen();
  expect(screen.getByText('RAFAEL')).toBeOnTheScreen();

  await user.press(screen.getByRole('tab', { name: 'Agenda' }));

  expect(screen.getByRole('tab', { name: 'Agenda' })).toBeSelected();
});

test('CA-10: o dia escolhido na agenda é mantido ao ir ao boletim e voltar', async () => {
  const user = userEvent.setup();
  await openApp(createStorage({ guardianId: '1', studentRm: 12567 }));
  await user.press(
    await screen.findByRole('button', { name: /^Dia da agenda/ }),
  );
  await user.press(screen.getByText('20 de março, quinta-feira'));

  await user.press(screen.getByRole('tab', { name: 'Boletim' }));
  await user.press(screen.getByRole('tab', { name: 'Agenda' }));

  expect(
    screen.getByRole('button', {
      name: 'Dia da agenda: 20 de março, quinta-feira',
    }),
  ).toBeOnTheScreen();
});

test('CA-05: trocar de aba fecha a lista de dias e libera o botão voltar', async () => {
  const user = userEvent.setup();
  await openApp(createStorage({ guardianId: '1', studentRm: 12567 }));
  await user.press(
    await screen.findByRole('button', { name: /^Dia da agenda/ }),
  );
  expect(screen.getByText('22 de março, sábado')).toBeOnTheScreen();

  await user.press(screen.getByRole('tab', { name: 'Boletim' }));
  await user.press(screen.getByRole('tab', { name: 'Agenda' }));

  expect(
    screen.getByRole('button', { name: /^Dia da agenda/ }),
  ).toBeCollapsed();
  expect(screen.queryByText('22 de março, sábado')).not.toBeOnTheScreen();
});

test('trocar de aba com a lista aberta não puxa o leitor de tela de volta para a agenda', async () => {
  const user = userEvent.setup();
  const sendEvent = jest.mocked(AccessibilityInfo.sendAccessibilityEvent);
  sendEvent.mockClear();
  await openApp(createStorage({ guardianId: '1', studentRm: 12567 }));
  await user.press(
    await screen.findByRole('button', { name: /^Dia da agenda/ }),
  );
  await waitFor(() => expect(sendEvent).toHaveBeenCalled());
  sendEvent.mockClear();

  await user.press(screen.getByRole('tab', { name: 'Boletim' }));
  await act(() => new Promise<void>(resolve => setTimeout(resolve, 200)));

  expect(sendEvent).not.toHaveBeenCalled();
});

test('a fonte grande do sistema não estoura o rodapé', async () => {
  await openApp(createStorage({ guardianId: '1', studentRm: 12567 }));
  await screen.findByRole('tab', { name: 'Agenda' });

  expect(
    screen.getByText('BOLETIM', { includeHiddenElements: true }),
  ).toHaveProp('maxFontSizeMultiplier', maxFontScale);
});

test('CA-08: com a agenda em erro, o cabeçalho continua e o SAIR funciona', async () => {
  const user = userEvent.setup();
  await renderWithProviders(<RootNavigator />, {
    repository: {
      ...repository,
      getSchedule: () => Promise.reject(new Error('indisponível')),
    },
    storage: createStorage({ guardianId: '1', studentRm: 12567 }),
  });
  expect(
    await screen.findByRole('button', { name: 'TENTAR DE NOVO' }),
  ).toBeOnTheScreen();
  expect(screen.getByText('Olá, GUSTAVO')).toBeOnTheScreen();

  await user.press(screen.getByRole('button', { name: 'Sair' }));

  expect(await screen.findByLabelText('CPF')).toBeOnTheScreen();
});

test('CA-06 (spec 006): responsável sem alunos vê a explicação nas duas abas e só o SAIR', async () => {
  const user = userEvent.setup();
  // Sem repositório informado, vale o do app, que inclui o usuário de demonstração.
  await renderWithProviders(<RootNavigator />, { storage: createStorage() });

  await user.type(await screen.findByLabelText('CPF'), '00000000000');
  await user.type(screen.getByLabelText('SENHA'), '123456');
  await user.press(screen.getByRole('button', { name: 'FAZER LOGIN' }));

  expect(
    await screen.findByText('Olá, MARINA', {}, { timeout: 3000 }),
  ).toBeOnTheScreen();
  const message = 'Este responsável ainda não tem alunos vinculados.';
  expect(screen.getByText(message)).toBeOnTheScreen();
  expect(
    screen.queryByRole('button', { name: 'Trocar perfil' }),
  ).not.toBeOnTheScreen();

  await user.press(screen.getByRole('tab', { name: 'Boletim' }));
  expect(screen.getByRole('header', { name: 'BOLETIM' })).toBeOnTheScreen();
  expect(screen.getByText(message)).toBeOnTheScreen();

  await user.press(screen.getByRole('button', { name: 'Sair' }));
  expect(await screen.findByLabelText('CPF')).toBeOnTheScreen();
});

describe('boletim dentro do app', () => {
  const openReportCard = async (user: ReturnType<typeof userEvent.setup>) => {
    await openApp(createStorage({ guardianId: '1', studentRm: 12567 }));
    await user.press(await screen.findByRole('tab', { name: 'Boletim' }));
    await screen.findByText('1º TRIMESTRE');
  };

  test('CA-11: o ano e o que estava aberto são mantidos ao ir à agenda e voltar', async () => {
    const user = userEvent.setup();
    await openReportCard(user);
    await user.press(screen.getByRole('button', { name: /^Ano do boletim/ }));
    await user.press(screen.getByText('6EF - 2024'));
    await user.press(screen.getByRole('button', { name: '2º TRIMESTRE' }));

    await user.press(screen.getByRole('tab', { name: 'Agenda' }));
    await user.press(screen.getByRole('tab', { name: 'Boletim' }));

    expect(
      screen.getByRole('button', { name: 'Ano do boletim: 6EF - 2024' }),
    ).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: '2º TRIMESTRE' })).toBeExpanded();
    expect(
      screen.getByRole('button', { name: '1º TRIMESTRE' }),
    ).toBeCollapsed();
  });

  test('CA-07: trocar de aba fecha a lista de anos e libera o botão voltar', async () => {
    const user = userEvent.setup();
    await openReportCard(user);
    await user.press(screen.getByRole('button', { name: /^Ano do boletim/ }));
    expect(screen.getByText('6EF - 2024')).toBeOnTheScreen();

    await user.press(screen.getByRole('tab', { name: 'Agenda' }));
    await user.press(screen.getByRole('tab', { name: 'Boletim' }));

    expect(
      screen.getByRole('button', { name: /^Ano do boletim/ }),
    ).toBeCollapsed();
    expect(screen.queryByText('6EF - 2024')).not.toBeOnTheScreen();
  });

  test('CA-09: com o boletim em erro, a agenda, o cabeçalho e o SAIR continuam funcionando', async () => {
    const user = userEvent.setup();
    await renderWithProviders(<RootNavigator />, {
      repository: {
        ...repository,
        getReportCards: () => Promise.reject(new Error('indisponível')),
      },
      storage: createStorage({ guardianId: '1', studentRm: 12567 }),
    });
    expect(await screen.findByText('Matemática I')).toBeOnTheScreen();

    await user.press(screen.getByRole('tab', { name: 'Boletim' }));

    expect(
      await screen.findByRole('button', { name: 'TENTAR DE NOVO' }),
    ).toBeOnTheScreen();
    expect(screen.getByText('Olá, GUSTAVO')).toBeOnTheScreen();

    await user.press(screen.getByRole('tab', { name: 'Agenda' }));
    expect(screen.getByText('Matemática I')).toBeOnTheScreen();

    await user.press(screen.getByRole('button', { name: 'Sair' }));
    expect(await screen.findByLabelText('CPF')).toBeOnTheScreen();
  });
});
