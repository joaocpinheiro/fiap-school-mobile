import { Alert } from 'react-native';
import * as Keychain from 'react-native-keychain';
import { createJsonGuardianRepository } from '../data/guardianRepository';
import guardians from '../data/guardians.json';
import type { SessionStorage, StoredSession } from '../session';
import { darkTheme, lightTheme } from '../theme';
import {
  renderWithProviders,
  screen,
  userEvent,
} from '../../../test/test-utils';
import { AppHeader } from './AppHeader';

const repository = createJsonGuardianRepository(guardians, 0);

function openHeader(
  guardianId: string,
  onSwitchStudent: (() => void) | undefined,
  studentRm: number | null = null,
) {
  const stored: StoredSession = { guardianId, studentRm };
  const storage: SessionStorage = {
    load: async () => stored,
    save: async () => {},
    clear: async () => {},
  };
  return renderWithProviders(<AppHeader onSwitchStudent={onSwitchStudent} />, {
    repository,
    storage,
  });
}

test('CA-03: com mais de um aluno, mostra TROCAR PERFIL e SAIR, e o toque avisa a tela', async () => {
  const user = userEvent.setup();
  const onSwitchStudent = jest.fn();
  await openHeader('1', onSwitchStudent, 12567);

  await user.press(
    await screen.findByRole('button', { name: 'Trocar perfil' }),
  );

  expect(onSwitchStudent).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('button', { name: 'Sair' })).toBeOnTheScreen();
  expect(screen.getByText('TROCAR PERFIL')).toBeOnTheScreen();
});

test('CA-02: com um aluno só, mostra só o SAIR', async () => {
  await openHeader('2', jest.fn(), 13752);

  expect(await screen.findByText('Olá, ADELAIDE')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Sair' })).toBeOnTheScreen();
  expect(
    screen.queryByRole('button', { name: 'Trocar perfil' }),
  ).not.toBeOnTheScreen();
});

test('sem a ação de trocar, o cabeçalho não oferece TROCAR PERFIL', async () => {
  await openHeader('1', undefined, 12567);

  expect(await screen.findByText('Olá, GUSTAVO')).toBeOnTheScreen();
  expect(
    screen.queryByRole('button', { name: 'Trocar perfil' }),
  ).not.toBeOnTheScreen();
});

test('CA-05: o cabeçalho mostra o aluno selecionado, e não o primeiro da lista', async () => {
  await openHeader('1', jest.fn(), 12568);

  expect(await screen.findByText('JOANA')).toBeOnTheScreen();
  expect(screen.getByText('2EM - RM 12568 - Matutino')).toBeOnTheScreen();
});

test('a fonte grande do sistema não faz as ações do cabeçalho encostarem no logo', async () => {
  await openHeader('1', jest.fn(), 12567);
  await screen.findByText('Olá, GUSTAVO');

  expect(screen.getByText('TROCAR PERFIL')).toHaveProp(
    'maxFontSizeMultiplier',
    1.1,
  );
  expect(screen.getByText('SAIR')).toHaveProp('maxFontSizeMultiplier', 1.1);
});

test('um nome de aluno em duas linhas fica centralizado, como o resto do cabeçalho', async () => {
  await openHeader('1', jest.fn(), 12567);

  expect(await screen.findByText('RAFAEL')).toHaveStyle({
    textAlign: 'center',
  });
});

test('se não der para sair, avisa e mantém a pessoa logada', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const user = userEvent.setup();
  await renderWithProviders(<AppHeader />, {
    repository,
    storage: {
      load: async () => ({ guardianId: '1', studentRm: 12567 }),
      save: async () => {},
      clear: async () => {
        throw new Error('falha');
      },
    },
  });

  await user.press(await screen.findByRole('button', { name: 'Sair' }));

  expect(alert).toHaveBeenCalledWith(
    'Não foi possível sair',
    'Tente novamente.',
  );
  expect(screen.getByText('Olá, GUSTAVO')).toBeOnTheScreen();
  alert.mockRestore();
});

describe('botão do tema (spec 010)', () => {
  const themeButton = (name: RegExp | string = /^Tema:/) =>
    screen.getByRole('button', { name });

  beforeEach(() =>
    Keychain.resetGenericPassword({ service: 'com.fiapschool.theme' }),
  );
  afterEach(() => jest.restoreAllMocks());

  test('CA-09: diz o tema em uso, tem área de toque de 44 × 48 e abre as três opções', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    const user = userEvent.setup();
    await openHeader('1', jest.fn(), 12567);
    await screen.findByText('Olá, GUSTAVO');

    // 48 de altura, como as outras ações, e 16 + 16 + 12 = 44 de largura com o hitSlop.
    expect(themeButton('Tema: padrão do celular')).toHaveStyle({
      minHeight: 48,
    });
    expect(themeButton()).toHaveProp('hitSlop', { left: 16, right: 12 });
    await user.press(themeButton());

    const buttons = alert.mock.calls[0][2] ?? [];
    expect(buttons.map(button => button.text)).toEqual([
      'Claro',
      'Escuro',
      'Padrão do celular',
    ]);
    expect(alert.mock.calls[0][3]).toEqual({ cancelable: true });
  });

  test('CA-09: escolher "Claro" muda as cores na hora e o botão passa a dizer "Tema: claro"', async () => {
    jest
      .spyOn(Alert, 'alert')
      .mockImplementation((_title, _message, buttons) =>
        buttons?.find(button => button.text === 'Claro')?.onPress?.(),
      );
    const user = userEvent.setup();
    await openHeader('1', jest.fn(), 12567);
    await screen.findByText('Olá, GUSTAVO');
    expect(screen.getByText('SAIR')).toHaveStyle({
      color: darkTheme.colors.text,
    });

    await user.press(themeButton());

    expect(themeButton('Tema: claro')).toBeOnTheScreen();
    expect(screen.getByText('SAIR')).toHaveStyle({
      color: lightTheme.colors.text,
    });
  });

  test('CA-09: com um aluno só, o botão do tema fica ao lado do SAIR', async () => {
    await openHeader('2', jest.fn(), 13752);
    await screen.findByText('Olá, ADELAIDE');

    expect(themeButton()).toBeOnTheScreen();
    expect(
      screen.queryByRole('button', { name: 'Trocar perfil' }),
    ).not.toBeOnTheScreen();
  });
});
