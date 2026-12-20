# Plano 007: API própria (opcional)

- **Status:** concluído

## Abordagem
De dentro para fora: servidor completo e testado sozinho, depois a nova fonte de dados no app, e só no fim a chave que escolhe entre as duas. O app já fala com um contrato (`GuardianRepository`), então telas, hooks e `SessionProvider` não mudam. A decisão de arquitetura está no [ADR 0009](../../decisions/0009-api-propria-opcional.md).

## Decisões
| Decisão | Alternativa descartada | Por quê |
|---|---|---|
| Servidor com o `http` do Node, sem dependência para rodar | Express ou Fastify | São cinco rotas. Liga com um comando, sem `yarn install` |
| TypeScript executado direto pelo Node (22.18 ou mais novo, em `engines`) | Compilar antes, ou JavaScript | Sem etapa de build. Exige `import` com `.ts` e só sintaxe que o Node sabe remover (`erasableSyntaxOnly`) |
| `typescript` e `@types/node` só no desenvolvimento da API | Sem checagem de tipos | O Node ignora os tipos ao executar: sem o `tsc`, erro de tipo passaria |
| Servidor só em `127.0.0.1` | Aceitar a rede local | Há senhas no JSON. O simulador do iPhone usa `localhost`, e o Android chega nele com `adb reverse` |
| Token aleatório (32 bytes), guardado na memória com prazo | JWT | Dá para encerrar no "SAIR", e não exige segredo nem biblioteca |
| Servidor repassa o JSON, sem validar agenda e boletim | Validar nos dois lados | Quem valida é o app, com o código que já existe. Um só lugar para corrigir |
| JSON lido com `readFileSync`, a partir de `import.meta.url` | `import` de JSON | Sem aviso de recurso experimental no Node 22 |
| Responsável da resposta montado campo a campo | Apagar CPF e senha de uma cópia | Campo novo no JSON nunca vaza por engano |
| Separar, nos `parse*`, "achar o responsável ou o aluno" de "validar o conteúdo" | Embrulhar a resposta no formato do JSON | As duas fontes usam a mesma validação |
| 404 na agenda ou no boletim vira erro, com "TENTAR DE NOVO" | Lista vazia, como no JSON | Falha de acesso não pode parecer "aluno sem aulas" |
| Tempo limite com `AbortController` e `setTimeout` | `AbortSignal.timeout` | Funciona com certeza no React Native e dá para testar com relógio falso |
| Token num item próprio do Keychain, cuidado pelo repositório da API | Guardar junto da sessão | O `SessionProvider` continua sem saber de onde vêm os dados |
| "SAIR" apaga o token primeiro e avisa o servidor sem esperar | Exigir a resposta do servidor | O "SAIR" fica imediato e não falha pela rede. O token esquecido vence em 12 horas |
| Endereço em `apiConfig.ts`, vazio por padrão | Biblioteca de `.env` | Não é segredo, e evita uma dependência nativa |
| A escolha da fonte recebe `isDev` por parâmetro | Ler `__DEV__` lá dentro | Dá para testar a release sem compilar (CA-03) |
| Checagem da API no job da CI que já existe | Job novo | Os dois jobs atuais já são obrigatórios para o merge |
| API recusa `Host` de fora do computador e login sem JSON (vindo da análise crítica) | Confiar só em escutar em `127.0.0.1` | Uma página aberta no navegador chegaria à API trocando o endereço do site (DNS rebinding) |

## Estrutura
- `api/src/`: `data.ts` (lê os JSON), `tokens.ts`, `http.ts` (corpo, resposta e erro), `api.ts` (rotas) e `server.ts` (só liga na porta). Cada teste ao lado do arquivo.
- `app/src/shared/data/`: `apiConfig.ts`, `chooseRepository.ts` e `api/` com `apiClient.ts`, `tokenStorage.ts` e `apiGuardianRepository.ts`.
- Ajudantes de teste: `api/src/testing.ts` (sobe a API numa porta livre) e `app/test/fakeApi.ts` (API falsa montada dos mesmos JSON).

## Testes
- **API (`node:test`):** servidor de verdade numa porta livre, chamado por HTTP. Relógio por parâmetro, para testar o token vencido sem esperar.
- **App (Jest):** `fetch` trocado pelo teste, com respostas montadas a partir do `guardians.json`, para o contrato não se afastar dos dados reais. Os testes atuais passam **sem alteração**.
- **E2E:** os cinco fluxos continuam no modo JSON, no Android e no iPhone. Com a API, conferência manual no Android.

## Riscos
- **Android:** sem `adb reverse tcp:3333 tcp:3333`, `localhost` é o próprio celular. Em desenvolvimento, o app registra no log que a API não respondeu e sugere o comando. Desde o React Native 0.77, o `console.log` não chega ao terminal do Metro: aparece no React Native DevTools (tecla `j`) e no `adb logcat`. No Android 17, conferir se a permissão de rede local atrapalha.
- **iPhone:** o `Info.plist` já libera a rede local, mas o modo API não é testado lá. Registrar no README.
- **Segurança:** o JSON continua dentro do app, porque é o padrão (ADR 0004). A API mostra como seria, e não torna secreto o que já está no pacote.
- **Regressão no modo JSON:** a T1 mexe na validação. Os testes atuais são a proteção.

## Tarefas
Uma tarefa por vez, com os testes dela, e tudo verde antes da seguinte. Cada tarefa vira um commit depois da avaliação do diff.
- [x] **T1:** `refactor: separa achar o responsável e o aluno de validar os dados`
- [x] **T2:** `feat: login da API com token` (CA-04, CA-05)
- [x] **T3:** `feat: responsável da sessão e logout na API` (CA-06)
- [x] **T4:** `feat: agenda e boletim na API, só para os alunos do responsável` (CA-07)
- [x] **T5:** `chore: CI confere os tipos e os testes da API`, com o Dependabot em `/api`
- [x] **T6:** `feat: cliente HTTP do app, com token e tempo limite` (CA-09)
- [x] **T7:** `feat: token da API guardado no Keychain` (CA-10, CA-12)
- [x] **T8:** `feat: repositório que lê os dados da API` (CA-08 a CA-13)
- [x] **T9:** `feat: escolha entre JSON e API, com o JSON como padrão` (CA-01 a CA-03)
- [x] **T10:** `docs: passo a passo da API no README e no AGENTS.md`
- [x] **T11:** validação: cinco E2E na release com o JSON; três usuários, API desligada, reabrir e sair no Android com a API; `docs: registra a conferência da API`

## Conferência
No Android 14 e no 17 (versão de desenvolvimento, com `adb reverse`; no 17, com a permissão de rede local):

| Item | Resultado |
|---|---|
| Os três usuários do README pela API | ok |
| Agenda e boletim da Joana iguais nos modos API e JSON | ok, comparando o que a tela mostra (só no 14) |
| Sem `adb reverse`: erro no login, e a dica no log do app | ok (só no 14) |
| API que nunca responde: o tempo limite de 10 s corta a chamada | ok, na abertura e no login |
| Reabrir com o token válido, e com o servidor reiniciado | continua logado; vai para o login (este, só no 14) |
| API fora do alcance e de volta (CA-11) | login, e depois direto para as aulas |
| Erro no boletim e TENTAR DE NOVO; SAIR sem a API | ok |
| Log do servidor | só método, caminho e status |

Modo JSON: os cinco E2E passam na release no Android 14 e no 17, e na CI do iPhone. Um clone novo, seguindo só o README e sem a `api/`, roda com os três usuários.

Não conferido:
- **Modo API no iPhone:** a CI do iPhone roda o modo JSON.

Limitações conhecidas, aceitas por ser uma API só de desenvolvimento:
- No iPhone, o token fica no Keychain depois de desinstalar o app. O próximo login o substitui, e ele vence em 12 horas.
- Com a API sem responder, a abertura do app espera o tempo limite antes do login.
- Depois que o servidor reinicia, as telas mostram erro até a pessoa sair e entrar de novo.
- Um envio cortado no meio fica pendente na memória do servidor. E o `/me` de outro responsável leva ao login sem apagar o token, que o próximo login substitui.
