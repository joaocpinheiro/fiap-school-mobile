# ADR 0006: Context + useReducer para o estado global

- **Data:** 2026-12-18
- **Status:** aceita

## Contexto
O estado global tem só dois dados: o responsável logado e o aluno selecionado. Os dois mudam raramente. O enunciado pede apenas as dependências necessárias.

## Decisão
Usar **Context + useReducer**, do próprio React. Estado de tela (dropdown aberto, acordeão) fica em `useState` local.

## Alternativas consideradas
- **Zustand:** leve, e evita re-render por seletor. Vale a pena com estado que muda muito, o que não acontece aqui.
- **Redux Toolkit:** ótimo em apps grandes; estrutura demais para dois dados.

## Consequências
- Nenhuma dependência extra.
- Toda tela que lê o contexto re-renderiza quando ele muda. É aceitável: isso só ocorre no login, no logout e na troca de aluno.
- Se o estado crescer ou mudar com frequência, reavaliar o Zustand.
