# ADR 0005: Yarn 1.22.22 como gerenciador de pacotes

- **Data:** 2026-12-18
- **Status:** aceita

## Contexto
A FIAP usa Yarn e também aceita npm.

## Decisão
Usar **Yarn 1.22.22**, com `yarn.lock` no repositório e a versão fixada em `packageManager`.

## Alternativas consideradas
- **npm:** atende da mesma forma, mas é diferente do padrão da equipe.
- **Yarn 3 ou 4:** mais novos, mas pedem configuração extra no React Native (`nodeLinker: node-modules`) e uma versão dentro do repositório.

## Consequências
- Alinhado com a equipe da FIAP.
- Projeto, CI e documentos usam os mesmos comandos.
- O Yarn 1 só recebe correções. Migrar para o 4 é um caminho natural num projeto de longo prazo.
