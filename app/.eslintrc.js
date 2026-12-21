const fs = require('fs');
const path = require('path');

/*
 * Regras de arquitetura do AGENTS.md que a máquina confere sozinha (harness):
 * quem quebrar uma delas, pessoa ou IA, é barrado no lint e na CI.
 */
const features = fs.readdirSync(path.join(__dirname, 'src/features'));

const restrictImports = patterns => ({
  'no-restricted-imports': ['error', { patterns }],
});

module.exports = {
  root: true,
  extends: '@react-native',
  overrides: [
    { files: ['scripts/**/*.js'], env: { node: true } },
    {
      files: ['src/**/*.{ts,tsx}'],
      // O tema define as cores, e o teste dele confere os valores do Figma.
      excludedFiles: [
        'src/shared/theme/theme.ts',
        'src/shared/theme/theme.test.ts',
      ],
      rules: {
        'no-restricted-syntax': [
          'error',
          {
            selector: 'Literal[value=/^(#[0-9a-f]{3,8}|rgba?\\(.*)$/i]',
            message: 'Use uma cor do tema (src/shared/theme).',
          },
          {
            // Lida fora do componente, a cor fica presa a um modo (spec 010).
            selector:
              "MemberExpression[object.name='theme'][property.name='colors']",
            message:
              'A cor muda com o modo claro ou escuro: leia do useTheme(), dentro do componente.',
          },
        ],
      },
    },
    ...features.map(feature => ({
      files: [`src/features/${feature}/**`],
      rules: restrictImports([
        {
          group: features
            .filter(other => other !== feature)
            .map(other => `**/${other}/**`),
          message: 'Uma feature não importa outra: mova o comum para shared.',
        },
        {
          group: ['**/shared/data/*.json'],
          message: 'A tela não lê o JSON: use a sessão ou o repositório.',
        },
      ]),
    })),
    {
      files: ['src/shared/**'],
      rules: restrictImports([
        {
          group: ['**/features/**', '**/app/**'],
          message: 'shared não depende de features nem de app.',
        },
      ]),
    },
    {
      // Os testes usam os dados da FIAP como massa de teste.
      files: ['src/**/*.test.{ts,tsx}'],
      rules: { 'no-restricted-imports': 'off' },
    },
  ],
};
