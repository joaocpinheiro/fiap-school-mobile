# AGENTS.md

Instruções para agentes de IA (Codex, Claude Code e outros) e para quem for manter este projeto.
O Claude Code lê este arquivo por meio do `CLAUDE.md`.

## Contexto
- App mobile em **React Native CLI 0.89.1** (sem Expo), **TypeScript**, para **Android e iOS**.
- Desafio técnico da FIAP: app para os responsáveis dos alunos da **FIAP School** verem as **aulas do dia** e o **boletim anual** (notas e faltas). Telas: login, aulas, boletim e troca de aluno. Escopo e suposições em `docs/specs/000-visao-geral/spec.md`.
- Obrigatório pelo enunciado: TypeScript, **Restyle** e **animação em todas as telas**. Pacotes com **Yarn 1.22.22** (não usar npm).
- Princípio: *a IA acelera o desenvolvimento; a decisão e a responsabilidade técnica são do desenvolvedor.*

## Ordem de leitura
1. Este arquivo: as regras.
2. `docs/roadmap.md`: quais funcionalidades existem e o status de cada uma.
3. `spec.md` e `plan.md` da funcionalidade em que vai trabalhar. As outras, só se precisar.

## Estrutura do repositório
- `docs/roadmap.md`: plano geral, com a lista de specs e o status de cada uma
- `app/`: projeto React Native (todo comando yarn ou Gradle roda aqui dentro)
- `docs/specs/`: especificações (SDD), uma pasta por funcionalidade, com `spec.md` e `plan.md` de até uma página cada
- `docs/decisions/`: decisões de arquitetura (ADRs)
- `firebase/`: script que carrega no Firebase os usuários, os dados e as regras (specs 008 e 011)
- `.github/workflows/ci.yml`: CI com lint, tipos, testes, build Android, build e execução no simulador iOS

## Mapa da documentação (ler sob demanda, só o que a tarefa precisa)
- Prompts de cada etapa do SDD: `docs/prompts-sdd.md`
- Test harness: `app/test/test-utils.tsx` (`renderWithProviders`) e `app/jest.setup.ts` (mocks nativos)
- Guia oficial do RNTL para IA: `app/node_modules/@testing-library/react-native/docs/guides/llm-guidelines.md`
- E2E (Maestro): `app/.maestro/*.yaml`, rodar com `maestro test .maestro --env APP_ID=<id do app>`. A CI do iOS roda esses flows: **se a tela inicial mudar, atualize o `smoke.yaml`**, senão a CI quebra
- Descrição de PR: `.github/pull_request_template.md`
- Firebase (padrão): README, seção "Firebase"; manutenção do projeto (carga e regras) em `firebase/README.md`; decisões nos planos 008 e 011 e nos ADRs 0010 e 0011

Organização de `app/src/`:
- `app/`: providers e navegação
- `features/` (`auth`, `schedule`, `reportCard`, `students`): tela, componentes e hook de cada funcionalidade. **Uma feature não importa outra**
- `shared/`: `theme` (tokens do Restyle), `ui` (componentes base), `data` (repositório), `session`, `utils`
- Fluxo dos dados: tela → hook → repositório → Firebase (padrão) ou JSON. A tela nunca lê o JSON direto. O repositório traduz os campos do JSON (português) para o modelo do app (inglês)
- O Firebase do projeto é o padrão: `shared/data/firebaseConfig.ts` vai para o Git preenchido (a configuração web não é segredo), e um teste falha se for enviado com `null`. `yarn firebase:config --clear` troca para o JSON, sem internet. Se o Firebase falhar, o app mostra o erro e nunca troca para o JSON sozinho

## Fluxo de trabalho (Spec-Driven Development)
1. **Spec** (`docs/specs/NNN-nome/spec.md`): o quê e por quê, com critérios de aceite. Nada de código antes.
2. **Plano** (`plan.md`): como fazer, decisões, riscos e a lista de tarefas. **Gate 1: o desenvolvedor aprova antes de qualquer código.**
3. **Implementação**: uma tarefa por vez, com testes e diff pequeno. Ao terminar, o agente mostra o diff e o resultado das checagens e para; o commit da tarefa só acontece depois que o desenvolvedor avalia e libera.
4. **Validação**: lint, tipos, testes, E2E, emulador e medição contra o Figma.
5. **Revisão**: o desenvolvedor lê o diff e confere os critérios de aceite. **Gate 2: OK para abrir o PR.**
6. **Liberação**: CI verde no Android e no iOS. **Gate 3: OK para o merge.**
7. **Encerramento**: atualizar o status em `docs/roadmap.md` e as decisões do plano; criar um ADR se a decisão vale para o projeto todo.

## Regras para o agente
- Responder em português e explicar o porquê de cada decisão de forma simples.
- Mostrar um plano antes de alterar arquivos e não alterar nada sem aprovação.
- **Parar e perguntar antes de:** abrir PR, fazer merge, adicionar dependência ou tomar decisão de arquitetura. Plano aprovado libera o início das tarefas, não os commits nem o PR: cada commit espera a avaliação do diff da tarefa.
- Preferir soluções atuais e oficiais do React Native CLI e avisar quando algo for prática antiga ou desatualizada.
- Não instalar dependência sem justificar: o que resolve, se é mantida, se tem código nativo, impacto no iOS.
- Não inventar API, versão ou comportamento. Na dúvida, dizer e propor como verificar.
- Ao concluir cada tarefa, fazer uma análise crítica: segurança, performance, tratamento de erros, iOS × Android.

## Qualidade
- **Código em inglês** (arquivos, variáveis, tipos, rotas). Em português: textos da tela, comentários, documentação, nomes de teste e commits.
- Cores, espaços e fontes vêm sempre do tema (`shared/theme`), nunca soltos na tela.
- **Fidelidade ao Figma:** tamanhos, espaços, fontes e cores iguais aos do arquivo. O quadro tem 414 px de largura, e 1 px = 1 dp/pt; o topo do quadro corresponde ao início da safe area. Conferir medindo app e Figma na mesma escala. Desvio só com aprovação, registrado no plano da spec.
- Animações com Reanimated, respeitando "reduzir movimento" do sistema.
- Datas do JSON (`AAAA-MM-DD`): nunca `new Date(texto)`, que lê em UTC e no Brasil volta um dia.
- TypeScript estrito; `any` só com justificativa.
- Componentes pequenos; lógica de dados fora das telas (services e hooks).
- **Toda funcionalidade nova tem testes unitários.** Integração (tela com providers) quando há interação, e E2E (Maestro) nos fluxos principais.
- Toda tela com dados trata **carregando, vazio, erro e sucesso**. Erros mostram mensagem útil e opção de tentar de novo.
- Formulários: validação com mensagens claras; botão desabilitado enquanto envia; o teclado não pode cobrir campos.
- Acessibilidade básica: `accessibilityLabel` em botões só com ícone; áreas de toque de pelo menos 44–48 pt; contraste legível.
- Um assunto por commit, sem código provisório ou sem uso. Commits pequenos, em português, no formato `tipo: descrição` (feat, fix, refactor, docs, test, chore, ci).

## O que a máquina confere sozinha
- `yarn lint` barra: uma feature importando outra, `shared` importando features, tela lendo o JSON direto, cor fora do tema e qualquer aviso.
- A CI roda lint, tipos, testes, build Android e E2E no simulador do iPhone. A `main` só aceita PR com a CI verde.
- `node scripts/measure-screen.js` mede um print do app ou do Figma, para comparar posições em números.
- Regra que se repete em revisão deve virar checagem automática.

## iOS × Android (conferir em toda tarefa)
- **Permissões** declaradas nos dois lados: `AndroidManifest.xml` **e** `Info.plist` (frase de uso). Sem a frase, o iOS fecha o app.
- **Safe area**: o app é edge-to-edge (desenha atrás da barra de status). Usar `react-native-safe-area-context`, que já vem no template.
- **Teclado**: o comportamento difere entre as plataformas. Testar todo formulário com o teclado aberto.
- **Sombras**: `shadow*` no iOS e `elevation` no Android.
- **APIs de uma plataforma só** (ex.: `PermissionsAndroid`): sempre com `Platform.OS` e alternativa para a outra.
- **Lib nativa nova**: conferir suporte a iOS e à New Architecture. A CI do iOS precisa continuar verde.
- **Android 17 (API 37, nosso targetSdk)**: o app em modo debug precisa da permissão de **rede local** para falar com o Metro. Sem ela, fecha com "Unable to load script". Testar no Android 14 e no 17.

## Segurança
- Nenhum segredo no repositório. Usar `.env` fora do Git, com `.env.example` documentado.
- Firebase: a chave da conta de serviço fica fora do repositório e nunca é aberta nem mostrada; a configuração web fica no Git, porque não é segredo (spec 011). A proteção dos dados são as regras do Firestore (`firebase/firestore.rules`): conferir com `yarn check-rules` a cada mudança.
- Token de autenticação no **Keychain/Keystore** (`react-native-keychain`), nunca no AsyncStorage.
- Validar os dados que vêm da API; não registrar dados sensíveis em log; apenas HTTPS.

## Comandos (dentro de `app/`)
```bash
yarn start                                        # Metro (servidor do JavaScript)
yarn android --active-arch-only                   # compila e abre no emulador
yarn lint                                         # ESLint
yarn typecheck                                    # checagem de tipos
yarn test                                         # Jest
```

## Ambiente e versões
- Versões travadas: React Native 0.89.1, CLI 21.1.2, Node 22, JDK 17, Android SDK 37, NDK 28.2.
- O iOS é validado pela CI, no simulador do iPhone, com print, vídeo e E2E (ADR 0002).
- No Windows, manter o projeto num caminho curto: o build C++ tem limite de 260 caracteres.
