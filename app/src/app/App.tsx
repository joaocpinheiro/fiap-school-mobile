import { ThemeProvider } from '@shopify/restyle';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { theme } from '../shared/theme';
import { Box, Text } from '../shared/ui';

export function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider theme={theme}>
        {/* O app só tem tema escuro (Figma), então os ícones da barra de status são sempre claros. */}
        <StatusBar barStyle="light-content" />
        <Box
          flex={1}
          alignItems="center"
          justifyContent="center"
          backgroundColor="background"
        >
          <Text variant="sectionTitle" accessibilityRole="header">
            FIAP School
          </Text>
        </Box>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
