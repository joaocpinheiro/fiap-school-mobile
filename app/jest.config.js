module.exports = {
  preset: '@react-native/jest-preset',
  // Resolver oficial: nos testes, Reanimated e worklets usam a versão sem código nativo.
  resolver: 'react-native-reanimated/jest/resolver.js',
  // Mocks globais de módulos nativos (ver jest.setup.ts)
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  // React Navigation, Reanimated etc. são publicados em ESM e precisam passar pelo Babel.
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native.*|@react-native(-community)?|@react-navigation|@shopify/restyle)/)',
  ],
  // No Windows, muitos processos gravam o mesmo arquivo de cache ao mesmo tempo, e a primeira execução
  // falhava com "EPERM: operation not permitted, rename". Com 4 isso não ocorreu, e a suíte é mais rápida.
  ...(process.platform === 'win32' && { maxWorkers: 4 }),
};
