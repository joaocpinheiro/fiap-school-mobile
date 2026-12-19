# ADR 0005: Yarn 1.22.22 como gerenciador de pacotes

- **Data:** 2026-12-18
- **Status:** aceita

## Contexto
A FIAP usa Yarn no dia a dia e também aceita npm. O kit de CI tinha sido ensaiado com npm.

## Decisão
Usar **Yarn 1.22.22**, com `yarn.lock` no repositório e a versão fixada em `packageManager`.

## Alternativas consideradas
- **npm:** já validado no ensaio, mas diferente do padrão da equipe.
- **Yarn 3 ou 4:** mais novos, mas pedem configuração extra no React Native (`nodeLinker: node-modules`) e uma versão dentro do repositório.

## Consequências
- Alinhado com a equipe da FIAP.
- A CI e os documentos foram adaptados e precisam ser validados de novo.
- O Yarn 1 só recebe correções. Migrar para o 4 é um caminho natural num projeto de longo prazo.
