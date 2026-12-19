# Prompts do SDD (reutilizáveis)

Fazem parte do **harness de IA**: o mesmo pedido, sempre do mesmo jeito, em cada etapa. Funcionam no Claude Code e no Codex.
Troque `NNN` e `<...>` pelos valores reais.

## 0. Começar uma conversa nova
> Leia o `AGENTS.md` e o `docs/roadmap.md`. Diga em poucas linhas onde paramos e qual é a próxima spec.
> Depois escreva a spec e o plano dela e **espere a minha aprovação antes de escrever código**.

## 1. Especificar
> Com base no enunciado e na spec 000, escreva `docs/specs/NNN-<nome>/spec.md` seguindo `docs/specs/_modelo/spec.md`.
> Critérios de aceite no formato **Dado/Quando/Então**, incluindo os casos de **erro, vazio e carregando**. Liste as dúvidas em aberto.
> **Não escreva código.**

## 2. Planejar
> Leia a spec NNN e proponha o `plan.md`: abordagem, arquivos afetados, alternativas com prós e contras, riscos (iOS × Android, segurança, performance) e como vamos validar.
> Se precisar de dependência nova, justifique (New Architecture, manutenção, código nativo, iOS).
> **Não altere arquivos até eu aprovar.**

## 3. Quebrar em tarefas
> Quebre o plano aprovado em `tasks.md`: tarefas pequenas e verificáveis, cada uma com "pronto quando".

## 4. Implementar (uma tarefa por vez)
> Implemente **apenas** a tarefa Tn da spec NNN. Ao terminar: rode `yarn lint`, `yarn typecheck` e `yarn test` (dentro de `app/`) e me mostre os resultados e o resumo do diff.
> Se algo mudou em relação ao plano, registre no "Log de decisões" ou em "Surpresas e descobertas".

## 5. Testar
> Escreva testes para os critérios de aceite da spec NNN usando o harness `test/test-utils.tsx` (RNTL 14: `await render`, `getByRole`, `userEvent`).
> Siga `app/node_modules/@testing-library/react-native/docs/guides/llm-guidelines.md`. O nome de cada teste cita o critério (CA-xx).
> Se o fluxo for crítico, crie ou atualize um flow do Maestro em `app/.maestro/` usando `testID`.

## 6. Revisar (análise crítica)
> Revise o diff da spec NNN como um revisor sênior: segurança (OWASP MASVS), tratamento de erros, performance, acessibilidade, iOS × Android, testes faltando e aderência ao `AGENTS.md`.
> Liste os problemas por gravidade, com sugestão de correção. **Não corrija sem eu aprovar.**

## 7. Registrar
> Atualize `docs/ai-log.md` com o que você sugeriu nesta spec, o que eu aceitei e o que eu corrigi (com o porquê). Se houve decisão que vale para o projeto todo, proponha um ADR em `docs/decisions/`.

## 8. Fechar o PR e a conversa
> Escreva a descrição do PR da spec NNN no modelo `.github/pull_request_template.md`, com base nos commits e nos resultados das validações.

> Depois do merge: atualize o `docs/roadmap.md` (status, próximo passo e o que a próxima spec precisa saber) e me avise que posso encerrar esta conversa.
