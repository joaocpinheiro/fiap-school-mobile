# ADR 0008: Sessão no Keychain/Keystore

- **Data:** 2026-12-18
- **Status:** aceita (implementação na spec 002)

## Contexto
O responsável deve continuar logado ao fechar e reabrir o app.

## Decisão
Guardar a sessão com **react-native-keychain**: só o id do responsável e o RM do último aluno. **A senha nunca é salva.**

## Alternativas consideradas
- **AsyncStorage:** mais simples, mas grava sem criptografia. Não serve para sessão.
- **MMKV:** muito rápido, porém precisaria de uma chave guardada no Keychain do mesmo jeito.

## Consequências
- Dado protegido pelo sistema operacional nas duas plataformas.
- No iOS, o Keychain **sobrevive à desinstalação**. Na primeira abertura depois de instalar, o app deve limpar a sessão antiga, com a API `Settings` do próprio React Native.
