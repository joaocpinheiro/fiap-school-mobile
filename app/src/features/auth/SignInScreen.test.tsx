import { Keyboard, useColorScheme } from 'react-native';
import type { GuardianRepository } from '../../shared/data';
import { createJsonGuardianRepository } from '../../shared/data/guardianRepository';
import guardians from '../../shared/data/guardians.json';
import { lightTheme } from '../../shared/theme';
import {
  act,
  renderWithProviders,
  screen,
  userEvent,
} from '../../../test/test-utils';
import { SignInScreen } from './SignInScreen';

const jsonRepository = createJsonGuardianRepository(guardians, 0);

function createRepository(signIn: GuardianRepository['signIn']) {
  return { ...jsonRepository, signIn: jest.fn(signIn) };
}

const button = () => screen.getByRole('button', { name: 'FAZER LOGIN' });

async function fillForm(cpf: string, password: string) {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('CPF'), cpf);
  await user.type(screen.getByLabelText('SENHA'), password);
  return user;
}

test('CA-01: mostra o CPF com máscara enquanto a pessoa digita', async () => {
  await renderWithProviders(<SignInScreen />);

  await fillForm('96929456004', '');

  expect(screen.getByLabelText('CPF')).toHaveDisplayValue('969.294.560-04');
});

test('CA-02: o botão só libera com CPF completo e senha', async () => {
  await renderWithProviders(<SignInScreen />);
  expect(button()).toBeDisabled();

  const user = await fillForm('9692945600', '123456');
  expect(button()).toBeDisabled();

  await user.type(screen.getByLabelText('CPF'), '4');
  expect(button()).toBeEnabled();
});

test('CA-04: credenciais erradas mostram a mensagem e mantêm os campos', async () => {
  await renderWithProviders(<SignInScreen />, { repository: jsonRepository });

  const user = await fillForm('96929456004', 'errada');
  await user.press(button());

  expect(
    await screen.findByText(
      'Usuário ou senha inválida.\nPode tentar novamente?',
    ),
  ).toBeOnTheScreen();
  expect(screen.getByLabelText('CPF')).toHaveDisplayValue('969.294.560-04');
  expect(screen.getByLabelText('SENHA')).toHaveDisplayValue('errada');
  expect(button()).toBeEnabled();
});

test('CA-04: a mensagem some quando a pessoa corrige o campo', async () => {
  await renderWithProviders(<SignInScreen />, { repository: jsonRepository });
  const user = await fillForm('96929456004', 'errada');
  await user.press(button());
  await screen.findByText(/inválida/);

  await user.type(screen.getByLabelText('SENHA'), '1');

  expect(screen.queryByText(/inválida/)).not.toBeOnTheScreen();
});

test('CA-04: falha inesperada tem mensagem própria e permite tentar de novo', async () => {
  const repository = createRepository(async () => {
    throw new Error('falha');
  });
  await renderWithProviders(<SignInScreen />, { repository });

  const user = await fillForm('96929456004', '123456');
  await user.press(button());

  expect(
    await screen.findByText(/Não foi possível entrar agora/),
  ).toBeOnTheScreen();
  expect(button()).toBeEnabled();
});

test('CA-05: enquanto carrega, mostra o indicador e ignora outro toque', async () => {
  const repository = createRepository(() => new Promise(() => {}));
  await renderWithProviders(<SignInScreen />, { repository });

  const user = await fillForm('96929456004', '123456');
  await user.press(button());

  expect(button()).toBeBusy();
  expect(button()).toBeDisabled();
  expect(screen.queryByText('FAZER LOGIN')).not.toBeOnTheScreen();

  await user.press(button());
  expect(repository.signIn).toHaveBeenCalledTimes(1);
});

test('CA-05: dois envios seguidos, antes de a tela mudar, valem por um', async () => {
  const repository = createRepository(() => new Promise(() => {}));
  await renderWithProviders(<SignInScreen />, { repository });
  await fillForm('96929456004', '123456');

  const { onSubmitEditing } = screen.getByLabelText('SENHA').props;
  await act(() => {
    onSubmitEditing();
    onSubmitEditing();
  });

  expect(repository.signIn).toHaveBeenCalledTimes(1);
});

test('a tecla de confirmar do teclado, na senha, faz o login', async () => {
  const repository = createRepository(() => new Promise(() => {}));
  await renderWithProviders(<SignInScreen />, { repository });
  const user = userEvent.setup();

  await user.type(screen.getByLabelText('CPF'), '96929456004');
  await user.type(screen.getByLabelText('SENHA'), '123456', {
    submitEditing: true,
  });

  expect(repository.signIn).toHaveBeenCalledWith('96929456004', '123456');
});

test('a senha nunca aparece escrita na tela', async () => {
  await renderWithProviders(<SignInScreen />);

  expect(screen.getByLabelText('SENHA')).toHaveProp('secureTextEntry', true);
});

test('CA-09: com o teclado aberto, o logo cede espaço aos campos; ao fechar, volta ao Figma', async () => {
  const listeners: Record<string, () => void> = {};
  jest.spyOn(Keyboard, 'addListener').mockImplementation((event, listener) => {
    const previous = listeners[event];
    listeners[event] = () => {
      previous?.();
      (listener as () => void)();
    };
    return { remove: () => {} } as ReturnType<typeof Keyboard.addListener>;
  });
  await renderWithProviders(<SignInScreen />);

  const logo = () => screen.getByTestId('sign-in-logo');
  expect(logo()).toHaveStyle({ paddingTop: 100, paddingBottom: 80 });

  await act(() => listeners.keyboardWillShow());
  expect(logo()).toHaveStyle({ paddingTop: 16, paddingBottom: 32 });

  await act(() => listeners.keyboardWillHide());
  expect(logo()).toHaveStyle({ paddingTop: 100, paddingBottom: 80 });
});

test('no iOS, a senha não oferece "Save Password?", que cobriria o app', async () => {
  await renderWithProviders(<SignInScreen />);

  const password = screen.getByLabelText('SENHA');

  expect(password).toHaveProp('textContentType', 'oneTimeCode');
  expect(password).toHaveProp('autoComplete', 'off');
});

test('CA-02 (spec 010): no modo claro, o login tem o fundo claro', async () => {
  jest.mocked(useColorScheme).mockReturnValue('light');
  await renderWithProviders(<SignInScreen />);

  expect(screen.getByTestId('sign-in-screen')).toHaveStyle({
    backgroundColor: lightTheme.colors.background,
  });
});
