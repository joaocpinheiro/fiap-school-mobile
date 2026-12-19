# ADR 0007: React Navigation 7 e Reanimated 4

- **Data:** 2026-12-18
- **Status:** aceita

## Contexto
O app precisa de login, rodapé com duas abas, uma tela fora do rodapé e animação em todas as telas, sem perder fluidez.

## Decisão
- **React Navigation 7**, com pilha nativa, rodapé e modal.
- **Reanimated 4** para as animações, respeitando a opção "reduzir movimento" do sistema.

## Alternativas consideradas
- **React Navigation 8:** ainda é pré-lançamento.
- **Animated, do próprio React Native:** sem dependência, mas limitado para animar altura (acordeão e dropdown) fora da thread de JavaScript.
- **Lottie:** bom para ilustrações prontas, e não temos nenhuma no Figma.
- **Gesture Handler:** nenhuma tela pede gesto próprio.

## Consequências
- As transições e animações rodam nativamente e seguem fluidas mesmo com o JavaScript ocupado.
- São bibliotecas com código nativo: cada atualização exige recompilar e conferir a CI do iOS.
