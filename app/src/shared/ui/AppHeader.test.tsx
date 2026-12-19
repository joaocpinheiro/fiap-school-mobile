import { createJsonGuardianRepository } from '../data/guardianRepository';
import guardians from '../data/guardians.json';
import type { SessionStorage, StoredSession } from '../session';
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

test('CA-05: depois de trocar de aluno, o cabeçalho mostra o aluno novo', async () => {
  await openHeader('1', jest.fn(), 12568);

  expect(await screen.findByText('JOANA')).toBeOnTheScreen();
  expect(screen.getByText('2EM - RM 12568 - Matutino')).toBeOnTheScreen();
});
