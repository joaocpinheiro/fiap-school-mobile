module.exports = {
  presets: ['module:@react-native/babel-preset'],
  // Necessário para o Reanimated 4. Precisa ser SEMPRE o último plugin da lista.
  plugins: ['react-native-worklets/plugin'],
};
