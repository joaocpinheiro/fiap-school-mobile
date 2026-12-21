import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { BackHandler } from 'react-native';
import type { Guardian, GuardianRepository } from '../../shared/data';
import { createJsonGuardianRepository } from '../../shared/data/guardianRepository';
import guardians from '../../shared/data/guardians.json';
import { darkTheme, maxFontScale } from '../../shared/theme';
import type { SessionStorage, StoredSession } from '../../shared/session';
import {
  act,
  fireEvent,
  renderWithProviders,
  screen,
  userEvent,
} from '../../../test/test-utils';
import { ScheduleScreen } from './ScheduleScreen';

const jsonRepository = createJsonGuardianRepository(guardians, 0);

const Stack = createNativeStackNavigator();

/** A tela usa o foco da navegação, então abre dentro de uma, como no app. */
function ScheduleInNavigation() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Schedule" component={ScheduleScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

function createStorage(
  initial: StoredSession = { guardianId: '1', studentRm: 12567 },
): SessionStorage {
  let stored: StoredSession | null = initial;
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

const openSchedule = (repository: GuardianRepository = jsonRepository) =>
  renderWithProviders(<ScheduleInNavigation />, {
    repository,
    storage: createStorage(),
  });

/** Só a data é simulada: os timers reais continuam, porque a tela espera respostas assíncronas. */
function pretendTodayIs(year: number, monthIndex: number, day: number) {
  jest.useFakeTimers({
    now: new Date(year, monthIndex, day, 10),
    doNotFake: [
      'nextTick',
      'setImmediate',
      'clearImmediate',
      'setInterval',
      'clearInterval',
      'setTimeout',
      'clearTimeout',
      'requestAnimationFrame',
      'cancelAnimationFrame',
      'requestIdleCallback',
      'cancelIdleCallback',
      'performance',
      'queueMicrotask',
      'hrtime',
    ],
  });
}

afterEach(() => jest.useRealTimers());

const lessonTimes = () =>
  screen
    .getAllByText(/^\d{2}:\d{2} - \d{2}:\d{2}$/)
    .map(node => node.props.children);

test('CA-01 e CA-02: hoje fora da agenda abre no primeiro dia com aulas, em ordem de horário', async () => {
  await openSchedule();

  expect(await screen.findByText('Matemática I')).toBeOnTheScreen();
  expect(lessonTimes()).toEqual([
    '07:15 - 08:00',
    '08:00 - 08:45',
    '09:15 - 10:00',
    '10:00 - 10:45',
    '10:45 - 11:30',
    '11:30 - 12:15',
  ]);
  expect(screen.getByText('Coding')).toBeOnTheScreen();
  expect(screen.getByRole('header', { name: 'AGENDA' })).toBeOnTheScreen();
});

test('CA-02: com hoje na agenda, abre em hoje', async () => {
  pretendTodayIs(2025, 2, 19);
  await openSchedule();

  // Produção e Interpretação de Textos só é do Rafael na quarta-feira, 19 de março.
  expect(
    await screen.findByText('Produção e Interpretação de Textos'),
  ).toBeOnTheScreen();
  expect(screen.queryByText('Matemática I')).not.toBeOnTheScreen();
});

test('CA-01: cada aluno vê a própria agenda', async () => {
  await renderWithProviders(<ScheduleInNavigation />, {
    repository: jsonRepository,
    storage: createStorage({ guardianId: '1', studentRm: 12568 }),
  });

  expect(await screen.findByText('Geografia')).toBeOnTheScreen();
});

test('CA-07: se a agenda demora, o indicador aparece, mas não de imediato', async () => {
  await openSchedule({
    ...jsonRepository,
    getSchedule: () => new Promise(() => {}),
  });

  // O título já está na tela, e o indicador ainda não: ele não pisca em respostas rápidas.
  expect(
    await screen.findByRole('header', { name: 'AGENDA' }),
  ).toBeOnTheScreen();
  expect(screen.queryByLabelText('Carregando as aulas')).not.toBeOnTheScreen();

  expect(await screen.findByLabelText('Carregando as aulas')).toBeOnTheScreen();
});

test('CA-08: se a agenda falha, mostra o erro e tenta de novo', async () => {
  const user = userEvent.setup();
  const getSchedule = jest
    .fn(jsonRepository.getSchedule)
    .mockRejectedValueOnce(new Error('indisponível'));
  await openSchedule({ ...jsonRepository, getSchedule });

  expect(
    await screen.findByText(/Não foi possível carregar as aulas/),
  ).toBeOnTheScreen();
  // O cabeçalho e o "SAIR" seguem no ar, fora da tela que falhou.
  await user.press(screen.getByRole('button', { name: 'TENTAR DE NOVO' }));

  expect(await screen.findByText('Matemática I')).toBeOnTheScreen();
  expect(
    screen.queryByText(/Não foi possível carregar as aulas/),
  ).not.toBeOnTheScreen();
});

test('CA-09: aluno sem nenhuma aula cadastrada mostra uma explicação', async () => {
  await openSchedule({ ...jsonRepository, getSchedule: async () => [] });

  expect(
    await screen.findByText('Este aluno ainda não tem aulas cadastradas.'),
  ).toBeOnTheScreen();
});

test('CA-09: responsável sem alunos mostra uma explicação', async () => {
  const withoutStudents: GuardianRepository = {
    ...jsonRepository,
    findById: async id => {
      const guardian = await jsonRepository.findById(id);
      return guardian && ({ ...guardian, students: [] } satisfies Guardian);
    },
  };
  await openSchedule(withoutStudents);

  expect(
    await screen.findByText(
      'Este responsável ainda não tem alunos vinculados.',
    ),
  ).toBeOnTheScreen();
});

const dayButton = () => screen.getByRole('button', { name: /^Dia da agenda/ });

describe('escolha do dia', () => {
  test('CA-03: tocar no dia abre a lista com todos os dias da agenda', async () => {
    const user = userEvent.setup();
    await openSchedule();
    await screen.findByText('Matemática I');
    expect(dayButton()).toHaveAccessibleName(
      'Dia da agenda: 17 de março, segunda-feira',
    );
    expect(dayButton()).toBeCollapsed();

    await user.press(dayButton());

    for (const label of [
      '16 de março, domingo',
      '18 de março, terça-feira',
      '19 de março, quarta-feira',
      '20 de março, quinta-feira',
      '21 de março, sexta-feira',
      '22 de março, sábado',
    ]) {
      expect(screen.getByText(label)).toBeOnTheScreen();
    }
  });

  test('CA-09 (spec 006): com a lista aberta, o leitor de tela não vê o que está atrás', async () => {
    const user = userEvent.setup();
    await openSchedule();
    await screen.findByText('Matemática I');

    await user.press(dayButton());

    const behind = { name: /^Dia da agenda/ };
    expect(screen.queryByRole('button', behind)).not.toBeOnTheScreen();
    expect(screen.queryByText('Matemática I')).not.toBeOnTheScreen();
    expect(
      screen.getByRole('button', { ...behind, includeHiddenElements: true }),
    ).toBeExpanded();

    await user.press(
      screen.getByRole('button', { name: 'Fechar a lista de dias' }),
    );
    expect(dayButton()).toBeOnTheScreen();
    expect(screen.getByText('Matemática I')).toBeOnTheScreen();
  });

  test('CA-04: escolher um dia fecha a lista e mostra as aulas dele', async () => {
    const user = userEvent.setup();
    await openSchedule();
    await screen.findByText('Matemática I');

    await user.press(dayButton());
    await user.press(screen.getByText('18 de março, terça-feira'));

    // Língua Inglesa aparece uma vez na terça e duas vezes na segunda.
    expect(await screen.findByText('Língua Inglesa')).toBeOnTheScreen();
    expect(screen.queryByText('Matemática I')).not.toBeOnTheScreen();
    expect(dayButton()).toHaveAccessibleName(
      'Dia da agenda: 18 de março, terça-feira',
    );
    expect(dayButton()).toBeCollapsed();
    expect(
      screen.queryByText('19 de março, quarta-feira'),
    ).not.toBeOnTheScreen();
  });

  test('CA-05: tocar fora da lista fecha sem trocar o dia', async () => {
    const user = userEvent.setup();
    await openSchedule();
    await screen.findByText('Matemática I');

    await user.press(dayButton());
    await user.press(
      screen.getByRole('button', { name: 'Fechar a lista de dias' }),
    );

    expect(dayButton()).toBeCollapsed();
    expect(
      screen.queryByText('19 de março, quarta-feira'),
    ).not.toBeOnTheScreen();
    expect(screen.getByText('Matemática I')).toBeOnTheScreen();
  });

  test('CA-05: o botão voltar do Android fecha a lista sem sair da tela', async () => {
    const user = userEvent.setup();
    let pressBack: () => boolean | null | undefined = () => false;
    jest
      .spyOn(BackHandler, 'addEventListener')
      .mockImplementation((_event, handler) => {
        pressBack = () => handler({} as never);
        return { remove: jest.fn() };
      });
    await openSchedule();
    await screen.findByText('Matemática I');
    await user.press(dayButton());

    let handled: boolean | null | undefined;
    await act(async () => {
      handled = pressBack();
    });

    expect(handled).toBe(true);
    expect(dayButton()).toBeCollapsed();
  });

  test('CA-06: um dia sem aulas mostra o aviso', async () => {
    const user = userEvent.setup();
    await openSchedule();
    await screen.findByText('Matemática I');

    await user.press(dayButton());
    await user.press(screen.getByText('16 de março, domingo'));

    expect(await screen.findByText('Sem aulas neste dia')).toBeOnTheScreen();
    expect(screen.queryByText('Matemática I')).not.toBeOnTheScreen();
    // A ilustração é só enfeite: o leitor de tela lê apenas o texto.
    expect(screen.queryByRole('image')).not.toBeOnTheScreen();
  });
});

test('a fonte grande do sistema não estoura o campo nem a lista de dias', async () => {
  const user = userEvent.setup();
  await openSchedule();
  await screen.findByText('Matemática I');

  expect(screen.getByText('17 de março, segunda-feira')).toHaveProp(
    'maxFontSizeMultiplier',
    maxFontScale,
  );

  await user.press(dayButton());

  expect(screen.getByText('22 de março, sábado')).toHaveProp(
    'maxFontSizeMultiplier',
    maxFontScale,
  );
});

test('CA-11: com a tela rolada, a lista de dias abre colada ao campo e para antes do rodapé', async () => {
  const user = userEvent.setup();
  await openSchedule();
  await screen.findByText('Matemática I');
  // O Jest não calcula layout: estas são as medidas que o aparelho informaria.
  await fireEvent(dayButton(), 'layout', {
    nativeEvent: { layout: { x: 24, y: 120, width: 366, height: 45 } },
  });
  await fireEvent.scroll(screen.getByText('Matemática I'), {
    nativeEvent: { contentOffset: { x: 0, y: 50 } },
  });

  await user.press(dayButton());
  await fireEvent(
    screen.getByRole('button', { name: 'Fechar a lista de dias' }),
    'layout',
    { nativeEvent: { layout: { x: 0, y: 0, width: 414, height: 300 } } },
  );

  // Campo termina em 165; menos 50 de rolagem, mais 7 de espaço: 122. Sobram 178 até o rodapé.
  expect(screen.getByTestId('day-list')).toHaveStyle({
    top: 122,
    maxHeight: 178,
  });
});

describe('puxar para atualizar (spec 009)', () => {
  const scrollView = () =>
    screen.getByTestId('schedule-scroll', { includeHiddenElements: true });
  const refreshControl = () => scrollView().props.refreshControl.props;
  const refreshFailed =
    'Não foi possível atualizar. Puxe a tela para tentar de novo.';

  /** A agenda do Rafael com a primeira aula trocada, como se a escola tivesse mudado. */
  async function changedSchedule(rm: number) {
    const days = await jsonRepository.getSchedule(rm);
    return days.map(day =>
      day.date === '2025-03-17'
        ? {
            ...day,
            lessons: day.lessons.map((lesson, index) =>
              index === 0 ? { ...lesson, subject: 'Física' } : lesson,
            ),
          }
        : day,
    );
  }

  test('CA-01: puxar mantém as aulas na tela enquanto busca e então mostra as novas', async () => {
    const user = userEvent.setup();
    let answer: () => void = () => {};
    const getSchedule = jest
      .fn(jsonRepository.getSchedule)
      .mockImplementationOnce(jsonRepository.getSchedule)
      .mockImplementationOnce(
        rm =>
          new Promise(resolve => {
            answer = () => resolve(changedSchedule(rm));
          }),
      );
    await openSchedule({ ...jsonRepository, getSchedule });
    await screen.findByText('Matemática I');

    await user.pullToRefresh(scrollView());

    expect(refreshControl().refreshing).toBe(true);
    expect(screen.getByText('Matemática I')).toBeOnTheScreen();
    expect(
      screen.queryByLabelText('Carregando as aulas'),
    ).not.toBeOnTheScreen();

    await act(async () => answer());

    expect(await screen.findByText('Física')).toBeOnTheScreen();
    expect(screen.queryByText('Matemática I')).not.toBeOnTheScreen();
    expect(refreshControl().refreshing).toBe(false);
  });

  test('CA-03: depois de atualizar, continua no dia escolhido', async () => {
    const user = userEvent.setup();
    await openSchedule();
    await screen.findByText('Matemática I');
    await user.press(dayButton());
    await user.press(screen.getByText('18 de março, terça-feira'));

    await user.pullToRefresh(scrollView());

    expect(await screen.findByText('Língua Inglesa')).toBeOnTheScreen();
    expect(dayButton()).toHaveAccessibleName(
      'Dia da agenda: 18 de março, terça-feira',
    );
  });

  test('CA-03: se o dia escolhido sumiu, volta para o dia inicial', async () => {
    const user = userEvent.setup();
    const getSchedule = jest
      .fn(jsonRepository.getSchedule)
      .mockImplementationOnce(jsonRepository.getSchedule)
      .mockImplementationOnce(async rm =>
        (await jsonRepository.getSchedule(rm)).filter(
          day => day.date !== '2025-03-18',
        ),
      );
    await openSchedule({ ...jsonRepository, getSchedule });
    await screen.findByText('Matemática I');
    await user.press(dayButton());
    await user.press(screen.getByText('18 de março, terça-feira'));

    await user.pullToRefresh(scrollView());

    expect(await screen.findByText('Matemática I')).toBeOnTheScreen();
    expect(dayButton()).toHaveAccessibleName(
      'Dia da agenda: 17 de março, segunda-feira',
    );
  });

  test('CA-04: se a atualização falha, as aulas ficam e aparece o aviso, que some na próxima', async () => {
    const user = userEvent.setup();
    const getSchedule = jest
      .fn(jsonRepository.getSchedule)
      .mockImplementationOnce(jsonRepository.getSchedule)
      .mockRejectedValueOnce(new Error('sem internet'));
    await openSchedule({ ...jsonRepository, getSchedule });
    await screen.findByText('Matemática I');

    await user.pullToRefresh(scrollView());

    expect(await screen.findByText(refreshFailed)).toBeOnTheScreen();
    expect(screen.getByText('Matemática I')).toBeOnTheScreen();
    expect(refreshControl().refreshing).toBe(false);

    await user.pullToRefresh(scrollView());

    expect(screen.queryByText(refreshFailed)).not.toBeOnTheScreen();
    expect(screen.getByText('Matemática I')).toBeOnTheScreen();
  });

  test('CA-05 e CA-06: com a agenda vazia, puxar busca de novo sem o indicador do meio', async () => {
    const user = userEvent.setup();
    let answer: () => void = () => {};
    const getSchedule = jest
      .fn(jsonRepository.getSchedule)
      .mockResolvedValueOnce([])
      .mockImplementationOnce(
        rm =>
          new Promise(resolve => {
            answer = () => resolve(jsonRepository.getSchedule(rm));
          }),
      );
    await openSchedule({ ...jsonRepository, getSchedule });
    await screen.findByText('Este aluno ainda não tem aulas cadastradas.');

    await user.pullToRefresh(scrollView());
    // Mais que a espera do indicador do meio (200 ms): mesmo assim, ele não aparece.
    await act(() => new Promise<void>(resolve => setTimeout(resolve, 300)));

    expect(refreshControl().refreshing).toBe(true);
    expect(
      screen.queryByLabelText('Carregando as aulas'),
    ).not.toBeOnTheScreen();

    await act(async () => answer());

    expect(await screen.findByText('Matemática I')).toBeOnTheScreen();
  });

  test('CA-05: com o erro da primeira carga, puxar também busca de novo', async () => {
    const user = userEvent.setup();
    const getSchedule = jest
      .fn(jsonRepository.getSchedule)
      .mockRejectedValueOnce(new Error('indisponível'));
    await openSchedule({ ...jsonRepository, getSchedule });
    await screen.findByText(/Não foi possível carregar as aulas/);

    await user.pullToRefresh(scrollView());

    expect(await screen.findByText('Matemática I')).toBeOnTheScreen();
    expect(screen.queryByText(refreshFailed)).not.toBeOnTheScreen();
  });

  test('CA-08: com a lista de dias aberta, puxar não atualiza', async () => {
    const user = userEvent.setup();
    const getSchedule = jest.fn(jsonRepository.getSchedule);
    await openSchedule({ ...jsonRepository, getSchedule });
    await screen.findByText('Matemática I');
    await user.press(dayButton());

    await user.pullToRefresh(scrollView());

    expect(getSchedule).toHaveBeenCalledTimes(1);
    expect(refreshControl().enabled).toBe(false);
  });

  test('CA-09: o indicador usa a cor de destaque do tema', async () => {
    await openSchedule();
    await screen.findByText('Matemática I');

    expect(refreshControl()).toMatchObject({
      colors: [darkTheme.colors.primary],
      tintColor: darkTheme.colors.primary,
      progressBackgroundColor: darkTheme.colors.surface,
    });
  });
});
