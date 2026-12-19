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
};
