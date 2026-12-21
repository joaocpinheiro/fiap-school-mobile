# Prompts do SDD (reutilizáveis)

Fazem parte do **harness de IA**: o mesmo pedido, sempre do mesmo jeito, em cada etapa. Funcionam no Claude Code e no Codex.
Troque `NNN` e `<...>` pelos valores reais.

## 1. Especificar
> Com base no enunciado e na spec 000, escreva `docs/specs/NNN-<nome>/spec.md` seguindo `docs/specs/_modelo/spec.md`.
> Critérios de aceite no formato **Dado/Quando/Então**, incluindo os casos de **erro, vazio e carregando**. Liste as suposições, com o motivo.
> **Não escreva código.**

## 2. Planejar
> Leia a spec NNN e proponha o `plan.md`, seguindo `docs/specs/_modelo/plan.md`: abordagem, decisões com a alternativa descartada, riscos (iOS × Android, segurança, performance) e tarefas pequenas e verificáveis. No máximo uma página.
> Se precisar de dependência nova, justifique (New Architecture, manutenção, código nativo, iOS).
> **Não altere arquivos até eu aprovar.**

## 3. Implementar (uma tarefa por vez)
> Implemente **apenas** a tarefa Tn da spec NNN. Ao terminar: rode `yarn lint`, `yarn typecheck` e `yarn test` (dentro de `app/`) e me mostre os resultados e o resumo do diff. Então **pare**: eu reviso o diff e só depois você faz o commit.
> Se algo mudou em relação ao plano, registre nas decisões do plano.

## 4. Testar
> Escreva testes para os critérios de aceite da spec NNN usando o harness `test/test-utils.tsx` (RNTL 14: `await render`, `getByRole`, `userEvent`).
> Siga `app/node_modules/@testing-library/react-native/docs/guides/llm-guidelines.md`. O nome de cada teste cita o critério (CA-xx).
> Se o fluxo for crítico, crie ou atualize um flow do Maestro em `app/.maestro/` usando `testID`.

## 5. Revisar (análise crítica)
> Revise o diff da spec NNN como um revisor sênior: segurança (OWASP MASVS), tratamento de erros, performance, acessibilidade, iOS × Android, testes faltando e aderência ao `AGENTS.md`.
> Liste os problemas por gravidade, com sugestão de correção. **Não corrija sem eu aprovar.**

## 6. Registrar
> Atualize as decisões do `plan.md` da spec NNN com o que mudou durante a implementação e o porquê. Se houve decisão que vale para o projeto todo, proponha um ADR em `docs/decisions/`.

## 7. Fechar o PR
> Escreva a descrição do PR da spec NNN no modelo `.github/pull_request_template.md`, com base nos commits e nos resultados das validações.

> Depois do merge, atualize o status da spec em `docs/roadmap.md`.
