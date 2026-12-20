# Plano 007: API própria (opcional)

- **Status:** proposto

## Abordagem
De dentro para fora: servidor completo e testado sozinho, depois a nova fonte de dados no app, e só no fim a chave que escolhe entre as duas. O app já fala com um contrato (`GuardianRepository`), então telas, hooks e `SessionProvider` não mudam. A decisão de arquitetura está no [ADR 0009](../../decisions/0009-api-propria-opcional.md).

## Decisões
| Decisão | Alternativa descartada | Por quê |
|---|---|---|
| Servidor com o `http` do Node, sem dependência para rodar | Express ou Fastify | São cinco rotas. Liga com um comando, sem `yarn install` |
| TypeScript executado direto pelo Node (22.18 ou mais novo) | Compilar antes, ou JavaScript | Sem etapa de build. Exige `import` com `.ts` e só sintaxe que o Node sabe remover (`erasableSyntaxOnly`) |
| `typescript` e `@types/node` só no desenvolvimento da API | Sem checagem de tipos | O Node ignora os tipos ao executar: sem o `tsc`, erro de tipo passaria |
| Servidor só em `127.0.0.1` | Aceitar a rede local | Há senhas no JSON. O simulador do iPhone usa `localhost`, e o Android chega nele com `adb reverse` |
| Token aleatório (32 bytes), guardado na memória com prazo | JWT | Dá para encerrar no "SAIR", e não exige segredo nem biblioteca |
| Servidor repassa o JSON, sem validar agenda e boletim | Validar nos dois lados | Quem valida é o app, com o código que já existe. Um só lugar para corrigir |
| Separar, nos `parse*`, "achar o aluno" de "validar o conteúdo" | Embrulhar a resposta no formato do JSON | As duas fontes usam a mesma validação |
| Token num item próprio do Keychain, cuidado pelo repositório da API | Guardar junto da sessão | O `SessionProvider` continua sem saber de onde vêm os dados |
| "SAIR" avisa o servidor, mas apaga o token de qualquer forma | Exigir a resposta do servidor | Com a API desligada, a pessoa ficaria presa na conta. O token esquecido vence em 12 horas |
| Endereço em `apiConfig.ts`, vazio por padrão | Biblioteca de `.env` | Não é segredo, e evita uma dependência nativa |
| A escolha da fonte recebe `isDev` por parâmetro | Ler `__DEV__` lá dentro | Dá para testar a release sem compilar (CA-03) |
| Checagem da API no job da CI que já existe | Job novo | Os dois jobs atuais já são obrigatórios para o merge |

## Estrutura
- `api/src/`: `data.ts` (lê os JSON), `tokens.ts`, `http.ts` (corpo, resposta e erro), `api.ts` (rotas) e `server.ts` (só liga na porta). Cada teste ao lado do arquivo.
- `app/src/shared/data/`: `apiConfig.ts`, `chooseRepository.ts` e `api/` com `apiClient.ts`, `tokenStorage.ts` e `apiGuardianRepository.ts`.

## Testes
- **API (`node:test`):** servidor de verdade numa porta livre, chamado por HTTP. Relógio por parâmetro, para testar o token vencido sem esperar.
- **App (Jest):** `fetch` trocado pelo teste, com respostas montadas a partir do `guardians.json`, para o contrato não se afastar dos dados reais. Os testes atuais passam **sem alteração**.
- **E2E:** os cinco fluxos continuam no modo JSON, no Android e no iPhone. Com a API, conferência manual no Android.

## Riscos
- **Android:** sem `adb reverse tcp:3333 tcp:3333`, `localhost` é o próprio celular. Em desenvolvimento, o app avisa no terminal que a API não respondeu e sugere o comando. No Android 17, conferir se a permissão de rede local atrapalha.
- **iPhone:** o `Info.plist` já libera a rede local, mas o modo API não é testado lá. Registrar no README.
- **Segurança:** o JSON continua dentro do app, porque é o padrão (ADR 0004). A API mostra como seria, e não torna secreto o que já está no pacote.
- **Regressão no modo JSON:** a T1 mexe na validação. Os testes atuais são a proteção.

## Tarefas
Uma tarefa por vez, com os testes dela, e tudo verde antes da seguinte. Cada tarefa vira um commit depois da avaliação do diff.
- [ ] **T1:** `refactor: separa achar o aluno de validar a agenda e o boletim`
- [ ] **T2:** `feat: login da API com token` (CA-04, CA-05)
- [ ] **T3:** `feat: responsável da sessão e logout na API` (CA-06)
- [ ] **T4:** `feat: agenda e boletim na API, só para os alunos do responsável` (CA-07)
- [ ] **T5:** `chore: CI confere os tipos e os testes da API`, com o Dependabot em `/api`
- [ ] **T6:** `feat: cliente HTTP do app, com token e tempo limite` (CA-09)
- [ ] **T7:** `feat: token da API guardado no Keychain` (CA-10, CA-12)
- [ ] **T8:** `feat: repositório que lê os dados da API` (CA-08 a CA-13)
- [ ] **T9:** `feat: escolha entre JSON e API, com o JSON como padrão` (CA-01 a CA-03)
- [ ] **T10:** `docs: passo a passo da API no README e no AGENTS.md`
- [ ] **T11:** validação: cinco E2E na release com o JSON; três usuários, API desligada, reabrir e sair no Android com a API; `docs: registra a conferência da API`
