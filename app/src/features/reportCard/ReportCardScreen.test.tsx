import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { Guardian, GuardianRepository } from '../../shared/data';
import { createJsonGuardianRepository } from '../../shared/data/guardianRepository';
import guardians from '../../shared/data/guardians.json';
import type { SessionStorage, StoredSession } from '../../shared/session';
import {
  renderWithProviders,
  screen,
  userEvent,
} from '../../../test/test-utils';
import { ReportCardScreen } from './ReportCardScreen';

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

const termButton = (number: number) =>
  screen.getByRole('button', { name: `${number}º TRIMESTRE` });

test('CA-01: abre com o título e os três trimestres fechados', async () => {
  await openReportCard();

  expect(
    await screen.findByRole('header', { name: 'BOLETIM' }),
  ).toBeOnTheScreen();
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
