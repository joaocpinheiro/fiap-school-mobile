import { NavigationContainer } from '@react-navigation/native';
import { ScrollView, Text, View } from 'react-native';
import {
  fireEvent,
  renderWithProviders,
  screen,
  userEvent,
} from '../../../test/test-utils';
import { DropdownTrigger } from './DropdownTrigger';
import { useDropdown } from './useDropdown';

/** Onde a lista abre quando o cabeçalho ocupa quase toda a tela (tela pequena com fonte grande). */

function Example() {
  const dropdown = useDropdown();
  return (
    <View testID="area" onLayout={dropdown.onAreaLayout}>
      <ScrollView testID="scroll" {...dropdown.scrollProps}>
        <DropdownTrigger
          label="Dois"
          accessibilityLabel="Campo"
          open={dropdown.open}
          onPress={dropdown.toggle}
          onLayout={dropdown.onTriggerLayout}
          marginTop={0}
          inset={0}
          padding={0}
        />
      </ScrollView>
      {dropdown.open && (
        <Text>{`topo ${dropdown.listTop}, altura ${dropdown.listMaxHeight}`}</Text>
      )}
    </View>
  );
}

/** O Jest não calcula layout: estas são as medidas que o aparelho informaria. Campo de 130 a 190. */
async function openList(areaHeight: number, contentHeight: number) {
  const scrollTo = jest
    .spyOn(ScrollView.prototype, 'scrollTo')
    .mockImplementation(() => {});
  const user = userEvent.setup();
  await renderWithProviders(
    <NavigationContainer>
      <Example />
    </NavigationContainer>,
  );
  const trigger = screen.getByRole('button', { name: 'Campo' });
  await fireEvent(trigger, 'layout', {
    nativeEvent: { layout: { x: 0, y: 130, width: 270, height: 60 } },
  });
  await fireEvent(screen.getByTestId('area'), 'layout', {
    nativeEvent: { layout: { x: 0, y: 0, width: 320, height: areaHeight } },
  });
  await fireEvent(
    screen.getByTestId('scroll'),
    'contentSizeChange',
    320,
    contentHeight,
  );
  await user.press(trigger);
  return scrollTo;
}

afterEach(() => jest.restoreAllMocks());

test('com espaço, a tela não se mexe', async () => {
  const scrollTo = await openList(300, 800);

  expect(scrollTo).not.toHaveBeenCalled();
  expect(screen.getByText('topo 197, altura 103')).toBeOnTheScreen();
});

test('sem espaço, o campo sobe e a lista abre visível', async () => {
  const scrollTo = await openList(200, 800);

  // O campo começa em 130 e fica 7 abaixo do alto.
  expect(scrollTo).toHaveBeenCalledWith({ y: 123, animated: false });
  expect(screen.getByText('topo 74, altura 126')).toBeOnTheScreen();
});

test('com pouco conteúdo, o campo sobe só até o fim da rolagem', async () => {
  const scrollTo = await openList(200, 250);

  expect(scrollTo).toHaveBeenCalledWith({ y: 50, animated: false });
  expect(screen.getByText('topo 147, altura 53')).toBeOnTheScreen();
});
