import { createJsonGuardianRepository } from '../../shared/data/guardianRepository';
import guardians from '../../shared/data/guardians.json';
import type { SessionStorage, StoredSession } from '../../shared/session';
import {
  renderWithProviders,
  screen,
  userEvent,
  waitFor,
} from '../../../test/test-utils';
import { RootNavigator } from './RootNavigator';

/** Troca de aluno (spec 005) dentro do app inteiro: login, cabeçalho, escolha e abas. */

const repository = createJsonGuardianRepository(guardians, 0);

function createStorage(initial: StoredSession | null = null) {
  let stored = initial;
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

const openApp = (storage: SessionStorage) =>
  renderWithProviders(<RootNavigator />, { repository, storage });

type User = ReturnType<typeof userEvent.setup>;

async function signIn(user: User, cpf: string, password: string) {
  await user.type(await screen.findByLabelText('CPF'), cpf);
  await user.type(screen.getByLabelText('SENHA'), password);
  await user.press(screen.getByRole('button', { name: 'FAZER LOGIN' }));
}

const signInAsGustavo = (user: User) => signIn(user, '96929456004', '123456');

const rafaelCard = () =>
  screen.getByRole('button', {
    name: 'Rafael da Silva, 7EF - RM 12567 - Matutino',
  });
const joanaCard = () =>
  screen.getByRole('button', {
    name: 'Joana da Silva, 2EM - RM 12568 - Matutino',
  });

const pickerClosed = () =>
  waitFor(() => expect(screen.queryByText('FECHAR')).not.toBeOnTheScreen());

const openFromHeader = async (user: User) => {
  await user.press(
    await screen.findByRole('button', { name: 'Trocar perfil' }),
  );
  await screen.findByText('FECHAR');
};

describe('depois do login', () => {
  test('CA-01: com mais de um aluno, a escolha abre por cima das aulas, com o primeiro destacado', async () => {
    const user = userEvent.setup();
    await openApp(createStorage());

    await signInAsGustavo(user);

    expect(await screen.findByText('FECHAR')).toBeOnTheScreen();
    expect(rafaelCard()).toBeSelected();
    expect(joanaCard()).not.toBeSelected();
    // A agenda carrega por baixo da escolha, escondida do leitor de tela.
    expect(
      await screen.findByRole('button', {
        name: /^Dia da agenda/,
        includeHiddenElements: true,
      }),
    ).toBeOnTheScreen();
  });

  test('CA-07: FECHAR logo após o login fica com o primeiro aluno, nas aulas', async () => {
    const user = userEvent.setup();
    const storage = createStorage();
    await openApp(storage);
    await signInAsGustavo(user);

    await user.press(await screen.findByRole('button', { name: 'Fechar' }));

    await pickerClosed();
    expect(screen.getByText('RAFAEL')).toBeOnTheScreen();
    expect(await screen.findByText('Matemática I')).toBeOnTheScreen();
    expect(screen.getByRole('tab', { name: 'Agenda' })).toBeSelected();
    expect(await storage.load()).toEqual({
      guardianId: '1',
      studentRm: 12567,
    });
  });

  test('CA-02: com um aluno só, vai direto para as aulas e o cabeçalho tem só o SAIR', async () => {
    const user = userEvent.setup();
    await openApp(createStorage());

    await signIn(user, '50879567007', '987654');

    expect(await screen.findByText('Olá, ADELAIDE')).toBeOnTheScreen();
    expect(screen.queryByText('FECHAR')).not.toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Sair' })).toBeOnTheScreen();
    expect(
      screen.queryByRole('button', { name: 'Trocar perfil' }),
    ).not.toBeOnTheScreen();
    expect(
      await screen.findByRole('button', { name: /^Dia da agenda/ }),
    ).toBeOnTheScreen();
  });

  test('CA-09: sair e entrar de novo abre a escolha outra vez, com o primeiro aluno', async () => {
    const user = userEvent.setup();
    await openApp(createStorage({ guardianId: '1', studentRm: 12568 }));
    expect(await screen.findByText('JOANA')).toBeOnTheScreen();

    await user.press(screen.getByRole('button', { name: 'Sair' }));
    await signInAsGustavo(user);

    expect(await screen.findByText('FECHAR')).toBeOnTheScreen();
    expect(rafaelCard()).toBeSelected();
    expect(joanaCard()).not.toBeSelected();
    // A agenda carrega por baixo da escolha, escondida do leitor de tela.
    expect(
      await screen.findByRole('button', {
        name: /^Dia da agenda/,
        includeHiddenElements: true,
      }),
    ).toBeOnTheScreen();
  });
});

describe('TROCAR PERFIL', () => {
  const openSavedSession = (studentRm = 12567) =>
    openApp(createStorage({ guardianId: '1', studentRm }));

  test('CA-08: com sessão salva, abre direto nas aulas, sem a escolha', async () => {
    await openSavedSession(12568);

    expect(await screen.findByText('Olá, GUSTAVO')).toBeOnTheScreen();
    expect(screen.getByText('JOANA')).toBeOnTheScreen();
    expect(screen.queryByText('FECHAR')).not.toBeOnTheScreen();
  });

  test('CA-03: abre a escolha com o aluno atual destacado', async () => {
    const user = userEvent.setup();
    await openSavedSession(12568);

    await openFromHeader(user);

    expect(joanaCard()).toBeSelected();
    expect(rafaelCard()).not.toBeSelected();
  });

  test('CA-05: escolher outro aluno troca o cabeçalho e a agenda, e o dia volta ao início', async () => {
    const user = userEvent.setup();
    const storage = createStorage({ guardianId: '1', studentRm: 12567 });
    await openApp(storage);
    await user.press(
      await screen.findByRole('button', { name: /^Dia da agenda/ }),
    );
    await user.press(screen.getByText('20 de março, quinta-feira'));
    expect(
      screen.getByRole('button', {
        name: 'Dia da agenda: 20 de março, quinta-feira',
      }),
    ).toBeOnTheScreen();

    await openFromHeader(user);
    await user.press(joanaCard());
    await pickerClosed();

    expect(screen.getByText('JOANA')).toBeOnTheScreen();
    expect(screen.getByText('2EM - RM 12568 - Matutino')).toBeOnTheScreen();
    expect(
      await screen.findByRole('button', {
        name: 'Dia da agenda: 17 de março, segunda-feira',
      }),
    ).toBeOnTheScreen();
    expect(await storage.load()).toEqual({
      guardianId: '1',
      studentRm: 12568,
    });
  });

  test('CA-05: continua na aba em que estava, e o ano do boletim volta ao início', async () => {
    const user = userEvent.setup();
    await openSavedSession(12567);
    await user.press(await screen.findByRole('tab', { name: 'Boletim' }));
    await user.press(screen.getByRole('button', { name: /^Ano do boletim/ }));
    await user.press(screen.getByText('6EF - 2024'));
    expect(
      screen.getByRole('button', { name: 'Ano do boletim: 6EF - 2024' }),
    ).toBeOnTheScreen();

    await openFromHeader(user);
    await user.press(joanaCard());
    await pickerClosed();

    expect(screen.getByRole('tab', { name: 'Boletim' })).toBeSelected();
    expect(
      await screen.findByRole('button', {
        name: 'Ano do boletim: 2EM - 2025',
      }),
    ).toBeOnTheScreen();
  });

  test('CA-06: tocar no aluno já destacado só fecha, e o dia escolhido fica', async () => {
    const user = userEvent.setup();
    await openSavedSession(12567);
    await user.press(
      await screen.findByRole('button', { name: /^Dia da agenda/ }),
    );
    await user.press(screen.getByText('20 de março, quinta-feira'));

    await openFromHeader(user);
    await user.press(rafaelCard());
    await pickerClosed();

    expect(
      screen.getByRole('button', {
        name: 'Dia da agenda: 20 de março, quinta-feira',
      }),
    ).toBeOnTheScreen();
  });

  test('CA-07: FECHAR não troca o aluno', async () => {
    const user = userEvent.setup();
    const storage = createStorage({ guardianId: '1', studentRm: 12567 });
    await openApp(storage);
    await openFromHeader(user);

    await user.press(screen.getByRole('button', { name: 'Fechar' }));
    await pickerClosed();

    expect(screen.getByText('RAFAEL')).toBeOnTheScreen();
    expect(storage.save).not.toHaveBeenCalled();
  });

  test('CA-10: se a escolha não puder ser salva, a troca acontece mesmo assim, sem erro', async () => {
    const user = userEvent.setup();
    const storage = createStorage({ guardianId: '1', studentRm: 12567 });
    storage.save.mockRejectedValue(new Error('keychain'));
    await openApp(storage);
    await openFromHeader(user);

    await user.press(joanaCard());
    await pickerClosed();

    expect(screen.getByText('JOANA')).toBeOnTheScreen();
    expect(screen.queryByRole('alert')).not.toBeOnTheScreen();
  });

  test('CA-11: com a agenda em erro, ainda dá para trocar de aluno', async () => {
    const user = userEvent.setup();
    await renderWithProviders(<RootNavigator />, {
      repository: {
        ...repository,
        // Só o Rafael falha: a agenda da Joana abre.
        getSchedule: rm =>
          rm === 12567
            ? Promise.reject(new Error('indisponível'))
            : repository.getSchedule(rm),
      },
      storage: createStorage({ guardianId: '1', studentRm: 12567 }),
    });
    expect(
      await screen.findByRole('button', { name: 'TENTAR DE NOVO' }),
    ).toBeOnTheScreen();

    await openFromHeader(user);
    await user.press(joanaCard());
    await pickerClosed();

    expect(
      await screen.findByRole('button', { name: /^Dia da agenda/ }),
    ).toBeOnTheScreen();
    expect(
      screen.queryByRole('button', { name: 'TENTAR DE NOVO' }),
    ).not.toBeOnTheScreen();
  });

  test('CA-11: com o boletim em erro, ainda dá para trocar de aluno', async () => {
    const user = userEvent.setup();
    await renderWithProviders(<RootNavigator />, {
      repository: {
        ...repository,
        // Só o Rafael falha: o boletim da Joana abre.
        getReportCards: rm =>
          rm === 12567
            ? Promise.reject(new Error('indisponível'))
            : repository.getReportCards(rm),
      },
      storage: createStorage({ guardianId: '1', studentRm: 12567 }),
    });
    await user.press(await screen.findByRole('tab', { name: 'Boletim' }));
    expect(
      await screen.findByRole('button', { name: 'TENTAR DE NOVO' }),
    ).toBeOnTheScreen();

    await openFromHeader(user);
    await user.press(joanaCard());
    await pickerClosed();

    expect(
      await screen.findByRole('button', { name: 'Ano do boletim: 2EM - 2025' }),
    ).toBeOnTheScreen();
  });

  test('abrir a escolha com a lista de dias aberta fecha a lista e libera o botão voltar', async () => {
    const user = userEvent.setup();
    await openSavedSession();
    await user.press(
      await screen.findByRole('button', { name: /^Dia da agenda/ }),
    );
    expect(screen.getByText('22 de março, sábado')).toBeOnTheScreen();

    await openFromHeader(user);
    await user.press(screen.getByRole('button', { name: 'Fechar' }));
    await pickerClosed();

    expect(
      screen.getByRole('button', { name: /^Dia da agenda/ }),
    ).toBeCollapsed();
    expect(screen.queryByText('22 de março, sábado')).not.toBeOnTheScreen();
  });

  test('a escolha feita fica salva: ao reabrir o app, abre no último aluno, sem perguntar', async () => {
    const user = userEvent.setup();
    const storage = createStorage({ guardianId: '1', studentRm: 12567 });
    const first = await openApp(storage);
    await openFromHeader(user);
    await user.press(joanaCard());
    await pickerClosed();
    await first.unmount();

    await openApp(storage);

    expect(await screen.findByText('JOANA')).toBeOnTheScreen();
    expect(screen.queryByText('FECHAR')).not.toBeOnTheScreen();
  });

  test('CA-09: sair logo depois de trocar apaga tudo, inclusive o último aluno', async () => {
    const user = userEvent.setup();
    const storage = createStorage({ guardianId: '1', studentRm: 12567 });
    await openApp(storage);
    await openFromHeader(user);
    await user.press(joanaCard());
    await pickerClosed();

    await user.press(screen.getByRole('button', { name: 'Sair' }));

    expect(await screen.findByLabelText('CPF')).toBeOnTheScreen();
    expect(await storage.load()).toBeNull();
  });
});
