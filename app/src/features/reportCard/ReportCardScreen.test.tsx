import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { Guardian, GuardianRepository } from '../../shared/data';
import { createJsonGuardianRepository } from '../../shared/data/guardianRepository';
import guardians from '../../shared/data/guardians.json';
import type { SessionStorage, StoredSession } from '../../shared/session';
import { darkTheme, lightTheme, useToggleColorMode } from '../../shared/theme';
import { BackHandler, Pressable } from 'react-native';
import {
  act,
  renderWithProviders,
  screen,
  userEvent,
} from '../../../test/test-utils';
import { ReportCardScreen } from './ReportCardScreen';

// O teste do botão voltar troca o BackHandler: sem isto, a troca vazaria para os seguintes.
afterEach(() => jest.restoreAllMocks());

const jsonRepository = createJsonGuardianRepository(guardians, 0);

const Stack = createNativeStackNavigator();

/** A tela usa o foco da navegação, então abre dentro de uma, como no app. */
function ReportCardInNavigation() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="ReportCard" component={ReportCardScreen} />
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

const openReportCard = (
  repository: GuardianRepository = jsonRepository,
  storage: SessionStorage = createStorage(),
) => renderWithProviders(<ReportCardInNavigation />, { repository, storage });

const RAFAEL_SUBJECTS = [
  'Língua Portuguesa',
  'Produção e Interpretação de Textos',
  'Matemática I',
  'Matemática II',
  'Geografia',
  'História',
  'Ciências',
  'Língua Inglesa',
  'Arte',
  'Projeto',
  'Coding',
  'Educação Física',
];

const yearButton = () =>
  screen.getByRole('button', { name: /^Ano do boletim/ });

const termButton = (number: number) =>
  screen.getByRole('button', { name: `${number}º TRIMESTRE` });

test('CA-01: abre com o ano mais recente e os três trimestres fechados', async () => {
  await openReportCard();

  expect(
    await screen.findByRole('header', { name: 'BOLETIM' }),
  ).toBeOnTheScreen();
  expect(yearButton()).toHaveAccessibleName('Ano do boletim: 7EF - 2025');
  expect(screen.getByText('7EF - 2025')).toBeOnTheScreen();
  for (const number of [1, 2, 3]) {
    expect(await screen.findByText(`${number}º TRIMESTRE`)).toBeOnTheScreen();
    expect(termButton(number)).toBeCollapsed();
  }
  expect(screen.queryByText('Língua Portuguesa')).not.toBeOnTheScreen();
});

describe('trimestres', () => {
  test('CA-02: tocar abre as disciplinas do trimestre, e tocar de novo fecha', async () => {
    const user = userEvent.setup();
    await openReportCard();
    await screen.findByText('1º TRIMESTRE');

    await user.press(termButton(1));

    expect(termButton(1)).toBeExpanded();
    expect(screen.getByText('Língua Portuguesa')).toBeOnTheScreen();
    expect(screen.getByText('Educação Física')).toBeOnTheScreen();
    for (const name of RAFAEL_SUBJECTS) {
      expect(screen.getByText(name)).toBeOnTheScreen();
    }

    await user.press(termButton(1));

    expect(termButton(1)).toBeCollapsed();
    expect(screen.queryByText('Língua Portuguesa')).not.toBeOnTheScreen();
  });

  test('CA-02: mais de um trimestre pode ficar aberto', async () => {
    const user = userEvent.setup();
    await openReportCard();
    await screen.findByText('1º TRIMESTRE');

    await user.press(termButton(1));
    await user.press(termButton(3));

    expect(termButton(1)).toBeExpanded();
    expect(termButton(2)).toBeCollapsed();
    expect(termButton(3)).toBeExpanded();
    expect(screen.getAllByText('Língua Portuguesa')).toHaveLength(2);
  });

  test('cada trimestre mostra a própria lista: a Bianca não tem Arte no 1º', async () => {
    const user = userEvent.setup();
    await openReportCard(
      jsonRepository,
      createStorage({ guardianId: '2', studentRm: 13752 }),
    );
    await screen.findByText('1º TRIMESTRE');

    await user.press(termButton(1));
    expect(screen.queryByText('Arte')).not.toBeOnTheScreen();
    expect(screen.getByText('Coding')).toBeOnTheScreen();

    await user.press(termButton(2));
    expect(screen.getByText('Arte')).toBeOnTheScreen();
  });

  test('CA-10: trimestre sem disciplinas explica isso', async () => {
    const user = userEvent.setup();
    await openReportCard({
      ...jsonRepository,
      getReportCards: async () => [
        {
          year: 2025,
          className: '7EF',
          terms: [{ number: 1, subjects: [] }],
        },
      ],
    });
    await screen.findByText('1º TRIMESTRE');

    await user.press(termButton(1));

    expect(
      screen.getByText('Nenhuma disciplina neste trimestre.'),
    ).toBeOnTheScreen();
  });
});

test('CA-08: se o boletim demora, o indicador aparece, mas não de imediato', async () => {
  await openReportCard({
    ...jsonRepository,
    getReportCards: () => new Promise(() => {}),
  });

  expect(
    await screen.findByRole('header', { name: 'BOLETIM' }),
  ).toBeOnTheScreen();
  expect(screen.queryByLabelText('Carregando o boletim')).not.toBeOnTheScreen();

  expect(
    await screen.findByLabelText('Carregando o boletim'),
  ).toBeOnTheScreen();
});

test('CA-09: se o boletim falha, mostra o erro e tenta de novo', async () => {
  const user = userEvent.setup();
  const getReportCards = jest
    .fn(jsonRepository.getReportCards)
    .mockRejectedValueOnce(new Error('indisponível'));
  await openReportCard({ ...jsonRepository, getReportCards });

  expect(
    await screen.findByText(/Não foi possível carregar o boletim/),
  ).toBeOnTheScreen();
  await user.press(screen.getByRole('button', { name: 'TENTAR DE NOVO' }));

  expect(await screen.findByText('1º TRIMESTRE')).toBeOnTheScreen();
  expect(
    screen.queryByText(/Não foi possível carregar o boletim/),
  ).not.toBeOnTheScreen();
});

test('CA-10: aluno sem boletim mostra uma explicação', async () => {
  await openReportCard({ ...jsonRepository, getReportCards: async () => [] });

  expect(
    await screen.findByText('Este aluno ainda não tem boletim.'),
  ).toBeOnTheScreen();
});

test('CA-10: responsável sem alunos mostra uma explicação', async () => {
  const withoutStudents: GuardianRepository = {
    ...jsonRepository,
    findById: async id => {
      const guardian = await jsonRepository.findById(id);
      return guardian && ({ ...guardian, students: [] } satisfies Guardian);
    },
  };
  await openReportCard(withoutStudents);

  expect(
    await screen.findByText(
      'Este responsável ainda não tem alunos vinculados.',
    ),
  ).toBeOnTheScreen();
});

describe('disciplinas', () => {
  const subjectButton = (name: string) => screen.getByRole('button', { name });

  async function openFirstTerm(
    storage: SessionStorage = createStorage(),
    repository: GuardianRepository = jsonRepository,
  ) {
    const user = userEvent.setup();
    await openReportCard(repository, storage);
    await screen.findByText('1º TRIMESTRE');
    await user.press(termButton(1));
    return user;
  }

  test('CA-03: tocar na disciplina mostra a nota e as faltas, e tocar de novo esconde', async () => {
    const user = await openFirstTerm();
    expect(subjectButton('Língua Portuguesa')).toBeCollapsed();
    expect(screen.queryByText('Nota:')).not.toBeOnTheScreen();

    await user.press(subjectButton('Língua Portuguesa'));

    expect(subjectButton('Língua Portuguesa')).toBeExpanded();
    expect(screen.getByText('Nota:')).toBeOnTheScreen();
    expect(screen.getByText('9,5')).toBeOnTheScreen();
    expect(screen.getByText('Faltas:')).toBeOnTheScreen();
    expect(screen.getByText('0')).toBeOnTheScreen();

    await user.press(subjectButton('Língua Portuguesa'));

    expect(screen.queryByText('Nota:')).not.toBeOnTheScreen();
  });

  test('CA-03: mais de uma disciplina pode ficar aberta', async () => {
    const user = await openFirstTerm();

    await user.press(subjectButton('Língua Portuguesa'));
    await user.press(subjectButton('Produção e Interpretação de Textos'));

    expect(screen.getAllByText('Nota:')).toHaveLength(2);
    // A nota 8 aparece com uma casa, como no Figma.
    expect(screen.getByText('8,0')).toBeOnTheScreen();
  });

  test('CA-04: trimestre sem avaliação mostra "-" na nota e nas faltas', async () => {
    const user = await openFirstTerm();
    await user.press(termButton(2));

    await user.press(screen.getAllByRole('button', { name: 'Arte' })[1]);

    expect(screen.getAllByText('-')).toHaveLength(2);
  });

  test('CA-04: zero falta aparece como "0", e não como "-"', async () => {
    const user = await openFirstTerm();

    await user.press(subjectButton('Coding'));

    expect(screen.getByText('10,0')).toBeOnTheScreen();
    expect(screen.getByText('0')).toBeOnTheScreen();
    expect(screen.queryByText('-')).not.toBeOnTheScreen();
  });

  test('o leitor de tela lê a nota e as faltas numa frase só', async () => {
    const user = await openFirstTerm();

    await user.press(subjectButton('Ciências'));

    expect(
      screen.getByLabelText('Ciências: nota 8,0, faltas 4'),
    ).toBeOnTheScreen();
  });

  test('o leitor de tela diz que ainda não há nota, em vez de ler um traço', async () => {
    const user = await openFirstTerm();
    await user.press(termButton(3));

    await user.press(screen.getAllByRole('button', { name: 'Geografia' })[1]);

    expect(
      screen.getByLabelText(
        'Geografia: ainda sem nota, faltas ainda não lançadas',
      ),
    ).toBeOnTheScreen();
  });
});

describe('escolha do ano', () => {
  async function openYearList() {
    const user = userEvent.setup();
    await openReportCard();
    await screen.findByText('1º TRIMESTRE');
    await user.press(yearButton());
    return user;
  }

  test('CA-05: tocar no ano abre a lista, do mais novo para o mais antigo', async () => {
    await openYearList();

    // O campo também mostra 7EF - 2025, mas fica escondido do leitor enquanto a lista está aberta.
    const years = screen.getAllByText(/^\dEF - \d{4}$/);
    expect(years).toHaveLength(2);
    expect(years[0]).toHaveTextContent('7EF - 2025');
    expect(years[1]).toHaveTextContent('6EF - 2024');
  });

  test('CA-09 (spec 006): com a lista aberta, o leitor de tela não vê o que está atrás', async () => {
    await openYearList();

    expect(
      screen.queryByRole('button', { name: /^Ano do boletim/ }),
    ).not.toBeOnTheScreen();
    expect(screen.queryByText('1º TRIMESTRE')).not.toBeOnTheScreen();
  });

  test('CA-06: escolher outro ano fecha a lista e mostra a turma e os trimestres dele, fechados', async () => {
    const user = userEvent.setup();
    await openReportCard();
    await screen.findByText('1º TRIMESTRE');
    await user.press(termButton(1));
    await user.press(screen.getByRole('button', { name: 'Coding' }));
    expect(screen.getByText('10,0')).toBeOnTheScreen();
    await user.press(yearButton());

    await user.press(screen.getByText('6EF - 2024'));

    expect(yearButton()).toHaveAccessibleName('Ano do boletim: 6EF - 2024');
    expect(yearButton()).toBeCollapsed();
    expect(screen.queryByText('7EF - 2025')).not.toBeOnTheScreen();
    for (const number of [1, 2, 3]) {
      expect(termButton(number)).toBeCollapsed();
    }
    expect(screen.queryByText('Nota:')).not.toBeOnTheScreen();

    // Os dados são os de 2024: no 3º trimestre, Coding teve 7,5 e nenhuma falta.
    await user.press(termButton(3));
    await user.press(screen.getByRole('button', { name: 'Coding' }));
    expect(screen.getByText('7,5')).toBeOnTheScreen();
  });

  test('CA-07: tocar fora da lista fecha sem trocar o ano', async () => {
    const user = await openYearList();

    await user.press(
      screen.getByRole('button', { name: 'Fechar a lista de anos' }),
    );

    expect(yearButton()).toBeCollapsed();
    expect(screen.queryByText('6EF - 2024')).not.toBeOnTheScreen();
    expect(yearButton()).toHaveAccessibleName('Ano do boletim: 7EF - 2025');
  });

  test('CA-07: o botão voltar do Android fecha a lista sem sair da tela', async () => {
    const user = userEvent.setup();
    let pressBack: () => boolean | null | undefined = () => false;
    jest
      .spyOn(BackHandler, 'addEventListener')
      .mockImplementation((_event, handler) => {
        pressBack = () => handler({} as never);
        return { remove: jest.fn() };
      });
    await openReportCard();
    await screen.findByText('1º TRIMESTRE');
    await user.press(yearButton());

    let handled: boolean | null | undefined;
    await act(async () => {
      handled = pressBack();
    });

    expect(handled).toBe(true);
    expect(yearButton()).toBeCollapsed();
  });

  test('CA-10: ano sem trimestres explica isso e deixa escolher outro', async () => {
    const message = 'Este ano ainda não tem trimestres lançados.';
    const user = userEvent.setup();
    await openReportCard({
      ...jsonRepository,
      getReportCards: async () => [
        { year: 2026, className: '8EF', terms: [] },
        {
          year: 2025,
          className: '7EF',
          terms: [{ number: 1, subjects: [] }],
        },
      ],
    });
    expect(await screen.findByText(message)).toBeOnTheScreen();

    await user.press(yearButton());
    await user.press(screen.getByText('7EF - 2025'));
    expect(termButton(1)).toBeOnTheScreen();
    expect(screen.queryByText(message)).not.toBeOnTheScreen();

    await user.press(yearButton());
    await user.press(screen.getByText('8EF - 2026'));
    expect(screen.getByText(message)).toBeOnTheScreen();
    expect(screen.queryByText('1º TRIMESTRE')).not.toBeOnTheScreen();
  });

  test('aluno com um ano só vê o mesmo campo, com uma opção', async () => {
    const user = userEvent.setup();
    await openReportCard(
      jsonRepository,
      createStorage({ guardianId: '2', studentRm: 13752 }),
    );
    await screen.findByText('1º TRIMESTRE');

    await user.press(yearButton());

    // Só a opção da lista: o campo, atrás dela, fica escondido do leitor de tela.
    expect(screen.getByText('1EF - 2025')).toBeOnTheScreen();
  });
});

describe('puxar para atualizar (spec 009)', () => {
  const scrollView = () =>
    screen.getByTestId('report-card-scroll', { includeHiddenElements: true });
  const refreshControl = () => scrollView().props.refreshControl.props;
  const refreshFailed =
    'Não foi possível atualizar. Puxe a tela para tentar de novo.';

  /** O boletim do Rafael com a nota de Língua Portuguesa de 2025 mudada, como se a escola a corrigisse. */
  async function changedReportCards(rm: number) {
    const cards = await jsonRepository.getReportCards(rm);
    return cards.map(card =>
      card.year !== 2025
        ? card
        : {
            ...card,
            terms: card.terms.map(term => ({
              ...term,
              subjects: term.subjects.map(subject =>
                subject.subject === 'Língua Portuguesa'
                  ? { ...subject, grade: 7 }
                  : subject,
              ),
            })),
          },
    );
  }

  test('CA-02 e CA-03: puxar mantém o boletim enquanto busca, mostra a nota nova e deixa aberto o que estava aberto', async () => {
    const user = userEvent.setup();
    let answer: () => void = () => {};
    const getReportCards = jest
      .fn(jsonRepository.getReportCards)
      .mockImplementationOnce(jsonRepository.getReportCards)
      .mockImplementationOnce(
        rm =>
          new Promise(resolve => {
            answer = () => resolve(changedReportCards(rm));
          }),
      );
    await openReportCard({ ...jsonRepository, getReportCards });
    await screen.findByText('1º TRIMESTRE');
    await user.press(termButton(1));
    await user.press(screen.getByRole('button', { name: 'Língua Portuguesa' }));
    expect(screen.getByText('9,5')).toBeOnTheScreen();

    await user.pullToRefresh(scrollView());

    expect(refreshControl().refreshing).toBe(true);
    expect(screen.getByText('9,5')).toBeOnTheScreen();
    expect(
      screen.queryByLabelText('Carregando o boletim'),
    ).not.toBeOnTheScreen();

    await act(async () => answer());

    expect(await screen.findByText('7,0')).toBeOnTheScreen();
    expect(termButton(1)).toBeExpanded();
    expect(
      screen.getByRole('button', { name: 'Língua Portuguesa' }),
    ).toBeExpanded();
    expect(refreshControl().refreshing).toBe(false);
  });

  test('CA-03: depois de atualizar, continua no ano escolhido', async () => {
    const user = userEvent.setup();
    await openReportCard();
    await screen.findByText('1º TRIMESTRE');
    await user.press(yearButton());
    await user.press(screen.getByText('6EF - 2024'));

    await user.pullToRefresh(scrollView());

    expect(yearButton()).toHaveAccessibleName('Ano do boletim: 6EF - 2024');
  });

  test('CA-03: se o ano escolhido sumiu, volta para o mais recente', async () => {
    const user = userEvent.setup();
    const getReportCards = jest
      .fn(jsonRepository.getReportCards)
      .mockImplementationOnce(jsonRepository.getReportCards)
      .mockImplementationOnce(async rm =>
        (await jsonRepository.getReportCards(rm)).filter(
          card => card.year !== 2024,
        ),
      );
    await openReportCard({ ...jsonRepository, getReportCards });
    await screen.findByText('1º TRIMESTRE');
    await user.press(yearButton());
    await user.press(screen.getByText('6EF - 2024'));

    await user.pullToRefresh(scrollView());

    expect(yearButton()).toHaveAccessibleName('Ano do boletim: 7EF - 2025');
  });

  test('CA-04: se a atualização falha, o boletim fica e aparece o aviso, que some na próxima', async () => {
    const user = userEvent.setup();
    const getReportCards = jest
      .fn(jsonRepository.getReportCards)
      .mockImplementationOnce(jsonRepository.getReportCards)
      .mockRejectedValueOnce(new Error('sem internet'));
    await openReportCard({ ...jsonRepository, getReportCards });
    await screen.findByText('1º TRIMESTRE');

    await user.pullToRefresh(scrollView());

    expect(await screen.findByText(refreshFailed)).toBeOnTheScreen();
    expect(screen.getByText('1º TRIMESTRE')).toBeOnTheScreen();
    expect(refreshControl().refreshing).toBe(false);

    await user.pullToRefresh(scrollView());

    expect(screen.queryByText(refreshFailed)).not.toBeOnTheScreen();
    expect(screen.getByText('1º TRIMESTRE')).toBeOnTheScreen();
  });

  test('CA-05: sem boletim, puxar busca de novo', async () => {
    const user = userEvent.setup();
    const getReportCards = jest
      .fn(jsonRepository.getReportCards)
      .mockResolvedValueOnce([]);
    await openReportCard({ ...jsonRepository, getReportCards });
    await screen.findByText('Este aluno ainda não tem boletim.');

    await user.pullToRefresh(scrollView());

    expect(await screen.findByText('1º TRIMESTRE')).toBeOnTheScreen();
  });

  test('CA-05: com o erro da primeira carga, puxar também busca de novo', async () => {
    const user = userEvent.setup();
    const getReportCards = jest
      .fn(jsonRepository.getReportCards)
      .mockRejectedValueOnce(new Error('indisponível'));
    await openReportCard({ ...jsonRepository, getReportCards });
    await screen.findByText(/Não foi possível carregar o boletim/);

    await user.pullToRefresh(scrollView());

    expect(await screen.findByText('1º TRIMESTRE')).toBeOnTheScreen();
  });

  test('CA-08: com a lista de anos aberta, puxar não atualiza', async () => {
    const user = userEvent.setup();
    const getReportCards = jest.fn(jsonRepository.getReportCards);
    await openReportCard({ ...jsonRepository, getReportCards });
    await screen.findByText('1º TRIMESTRE');
    await user.press(yearButton());

    await user.pullToRefresh(scrollView());

    expect(getReportCards).toHaveBeenCalledTimes(1);
    expect(refreshControl().enabled).toBe(false);
  });
});

/** Faz o mesmo que o ícone do tema, que fica no cabeçalho das abas, fora desta tela. */
function ToggleTheme() {
  const toggle = useToggleColorMode();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Alternar tema"
      onPress={toggle}
    />
  );
}

test('CA-02 e CA-03 (spec 010): trocar o tema com a tela aberta muda as cores e mantém o ano e o trimestre', async () => {
  const user = userEvent.setup();
  await renderWithProviders(
    <>
      <ReportCardInNavigation />
      <ToggleTheme />
    </>,
    { repository: jsonRepository, storage: createStorage() },
  );
  await screen.findByText('1º TRIMESTRE');
  await user.press(yearButton());
  await user.press(screen.getByText('6EF - 2024'));
  await user.press(termButton(1));
  expect(termButton(1)).toHaveStyle({
    backgroundColor: darkTheme.colors.card,
  });

  await user.press(screen.getByRole('button', { name: 'Alternar tema' }));

  expect(termButton(1)).toHaveStyle({
    backgroundColor: lightTheme.colors.card,
  });
  expect(termButton(1)).toBeExpanded();
  expect(yearButton()).toHaveAccessibleName('Ano do boletim: 6EF - 2024');
});
