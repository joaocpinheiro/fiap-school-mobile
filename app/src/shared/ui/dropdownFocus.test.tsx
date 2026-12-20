import { NavigationContainer } from '@react-navigation/native';
import { AccessibilityInfo, Platform, View } from 'react-native';
import {
  act,
  fireEvent,
  renderWithProviders,
  screen,
  userEvent,
} from '../../../test/test-utils';
import { DropdownList } from './DropdownList';
import { DropdownTrigger } from './DropdownTrigger';
import { useDropdown } from './useDropdown';

/** CA-09 (spec 006): para onde o leitor de tela vai quando a lista abre e quando ela fecha. */

// O preset do React Native já troca esta função por uma simulada, que guarda as chamadas.
const sendEvent = jest.mocked(AccessibilityInfo.sendAccessibilityEvent);

function Example() {
  const dropdown = useDropdown();
  return (
    <View onLayout={dropdown.onAreaLayout}>
      <DropdownTrigger
        ref={dropdown.triggerRef}
        label="Dois"
        accessibilityLabel="Campo"
        open={dropdown.open}
        onPress={dropdown.toggle}
        onLayout={dropdown.onTriggerLayout}
        marginTop={0}
        inset={0}
        padding={0}
      />
      {dropdown.open && (
        <DropdownList
          options={[
            { key: '1', label: 'Um' },
            { key: '2', label: 'Dois' },
          ]}
          selectedKey="2"
          top={0}
          maxHeight={100}
          inset={0}
          rowPadding={0}
          endPadding={0}
          dismissLabel="Fechar a lista"
          onSelect={dropdown.close}
          onDismiss={dropdown.close}
        />
      )}
    </View>
  );
}

const renderExample = () =>
  renderWithProviders(
    <NavigationContainer>
      <Example />
    </NavigationContainer>,
  );

async function openList() {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  await renderExample();
  await user.press(screen.getByRole('button', { name: 'Campo' }));
  return user;
}
/** As propriedades do elemento que recebeu o último pedido de foco. */
const target = () =>
  (sendEvent.mock.calls.at(-1)?.[0] as unknown as { props: object }).props;
const wait = () => act(() => jest.advanceTimersByTime(100));

beforeEach(() => {
  jest.useFakeTimers();
  sendEvent.mockClear();
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

test.each([
  ['ios', 'focus'],
  ['android', 'viewHoverEnter'],
] as const)(
  'no %s, ao abrir, vai para a opção escolhida',
  async (os, event) => {
    jest.replaceProperty(Platform, 'OS', os);
    await openList();

    await wait();

    expect(sendEvent).toHaveBeenCalledTimes(1);
    expect(target()).toMatchObject({ accessibilityState: { selected: true } });
    expect(sendEvent.mock.calls[0][1]).toBe(event);
  },
);

test('ao fechar a lista, volta para o campo', async () => {
  const user = await openList();
  await wait();

  await user.press(screen.getByRole('button', { name: 'Um' }));
  await wait();

  expect(sendEvent).toHaveBeenCalledTimes(2);
  expect(target()).toMatchObject({ accessibilityLabel: 'Campo' });
});

test('se a lista fecha antes da espera, só o campo recebe o foco', async () => {
  await renderExample();

  // O toque do userEvent dura mais que a espera; o do fireEvent é imediato.
  await fireEvent.press(screen.getByRole('button', { name: 'Campo' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Um' }));
  await wait();

  expect(sendEvent).toHaveBeenCalledTimes(1);
  expect(target()).toMatchObject({ accessibilityLabel: 'Campo' });
});
