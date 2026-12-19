# Plano: Spec 001 Fundação

- **Status:** concluído

## Abordagem
Criar o projeto com versões travadas, instalar de uma vez todas as bibliotecas nativas e compilar logo. A navegação entra na spec 002, junto com a primeira tela de verdade.

## Arquivos afetados
| Arquivo | Mudança |
|---|---|
| `app/` | Projeto React Native 0.89.1 |
| `app/src/shared/theme`, `app/src/shared/ui` | Tokens do Restyle, `Box` e `Text` |
| `app/src/app/App.tsx` | Providers de tema e safe area |
| `app/android/.../MainActivity.kt` | Ajuste exigido pelo react-native-screens |
| `app/jest.config.js`, `app/jest.setup.ts`, `app/test/` | Test harness |
| `.github/workflows/ci.yml` | CI com Yarn |

## Riscos e cuidados
- **iOS × Android:** as fontes precisam ser ligadas nos dois lados (`assets/fonts` e `UIAppFonts`).
- **Windows:** o build C++ tem limite de 260 caracteres; o projeto precisa ficar num caminho curto.
- **Performance:** animações fora da thread de JavaScript.

## Como vamos validar
- `yarn lint`, `yarn typecheck` e `yarn test`
- Emulador Android 14, com print
- iOS: CI verde, com print e vídeo do simulador

## Log de decisões
| Data | Decisão | Por quê |
|---|---|---|
| 2026-12-18 | Mesmo identificador nos dois lados: `com.fiapschool` | Um só `APP_ID` nos testes E2E |
| 2026-12-18 | Sem gesture-handler | Nenhuma tela precisa de gesto próprio |
| 2026-12-18 | Remover `NSLocationWhenInUseUsageDescription` do `Info.plist` | O app não usa localização; a chave vem vazia no template |
| 2026-12-18 | Código em inglês | É a convenção mais comum. O repositório traduz os campos do JSON, que vêm em português |
| 2026-12-18 | Sem telas provisórias | Cada tela entra pronta, na spec dela; a navegação entra com a primeira |
| 2026-12-18 | Commits pequenos, um assunto por vez | Facilita a revisão e mostra a evolução do projeto |

## Surpresas e descobertas
- **Jest + Reanimated 4.8:** é preciso usar o resolver do próprio Reanimated (`react-native-reanimated/jest/resolver.js`). O resolver e o mock do worklets, sozinhos, quebram na inicialização.
- **Tela branca antes de o JavaScript carregar.** É o fundo padrão do Android, coberto pela splash na spec 006.

## Resultado e retrospectiva
- CI verde na primeira execução, com o E2E passando no simulador do iPhone 17 Pro.
- Compilar todas as bibliotecas nativas antes das telas confirmou cedo que elas funcionam juntas no Android e no iOS.
