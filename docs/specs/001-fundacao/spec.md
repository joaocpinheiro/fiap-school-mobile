# Spec 001: Fundação

- **Status:** implementada
- **Data:** 2026-12-18

## Objetivo
Ter um projeto que compila e abre no Android e no iOS **antes** de construir telas, para descobrir cedo os problemas de ambiente e de bibliotecas nativas.

## Escopo
- **Dentro:** projeto RN CLI, dependências, fonte Montserrat, tema Restyle, test harness, CI.
- **Fora:** telas, navegação, dados e sessão (specs 002 em diante).

## Critérios de aceite
- [x] **CA-01:** quando o app abre, então mostra o nome com a fonte e a cor do tema.
- [x] **CA-02:** a Montserrat e as cores do tema aparecem no Android e no iOS.
- [x] **CA-03:** a CI passa com lint, tipos, testes, build Android e execução no simulador do iPhone.
