/**
 * Configuração global dos testes: roda antes de cada arquivo de teste.
 * Aqui ficam os mocks de módulos NATIVOS, que não existem no ambiente do Jest.
 * Regra: toda lib nativa nova ganha seu mock aqui (de preferência o mock oficial da própria lib).
 */
import mockSafeAreaContext from 'react-native-safe-area-context/jest/mock';
import { setUpTests } from 'react-native-reanimated';

jest.mock('react-native-safe-area-context', () => mockSafeAreaContext);

// Suporte oficial do Reanimated ao Jest (animações rodam com relógio simulado).
setUpTests();
