# ADR 0001: React Native CLI, sem Expo

- **Data:** 2026-12-16
- **Status:** aceita

## Contexto
O desafio pede um app em React Native CLI. A documentação atual do React Native recomenda começar com um framework (Expo), mas o requisito aqui é trabalhar sem ele.

## Decisão
Usar o React Native CLI 0.89.1, com as pastas nativas `android/` e `ios/` sob nosso controle.

## Alternativas consideradas
- **Expo (com Expo Go ou development builds):** mais conveniente, mas não atende ao requisito.
- **Instalar o pacote `expo` só para abrir no Expo Go:** descartado. Deixaria de ser CLI puro, prenderia a versão do React Native à do Expo Go e não testaria a parte nativa real do app (Info.plist, permissões, build nativo).

## Consequências
- As libs nativas são escolhidas e configuradas por nós (permissões no `AndroidManifest.xml` e no `Info.plist`).
- Não há Expo Go: toda lib nativa nova exige recompilar o app.
- O build do iOS exige macOS (ver ADR 0002).
