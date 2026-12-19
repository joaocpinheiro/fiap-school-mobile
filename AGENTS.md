# AGENTS.md

Instruções para agentes de IA (Codex, Claude Code e outros) e para quem for manter este projeto.
O Claude Code lê este arquivo por meio do `CLAUDE.md`.

## Contexto
- App mobile em **React Native CLI 0.89.1** (sem Expo), **TypeScript**, para **Android e iOS**.
- Desafio técnico da FIAP: app para os responsáveis dos alunos da **FIAP School** verem as **aulas do dia** e o **boletim anual** (notas e faltas). Telas: login, aulas, boletim e troca de aluno. Escopo e suposições em `docs/specs/000-visao-geral/spec.md`.
- Obrigatório pelo enunciado: TypeScript, **Restyle** e **animação em todas as telas**. Pacotes com **Yarn 1.22.22** (não usar npm).
- Princípio: *a IA acelera o desenvolvimento; a decisão e a responsabilidade técnica são do desenvolvedor.*

## Começar por aqui
**Leia `docs/roadmap.md` primeiro:** diz onde paramos, o próximo passo e como conduzir cada spec. Uma spec por conversa; não é preciso reler as specs já concluídas.

## Estrutura do repositório
- `docs/roadmap.md`: plano geral, andamento e pendências
- `app/`: projeto React Native (todo comando yarn ou Gradle roda aqui dentro)
- `docs/specs/`: especificações (SDD), uma pasta por funcionalidade
- `docs/decisions/`: decisões de arquitetura (ADRs)
- `docs/ai-log.md`: registro do uso de IA
- `.github/workflows/ci.yml`: CI com lint, tipos, testes, build Android, build e execução no simulador iOS

## Mapa da documentação (ler sob demanda, só o que a tarefa precisa)
- Prompts de cada etapa do SDD: `docs/prompts-sdd.md`
- Test harness: `app/test/test-utils.tsx` (`renderWithProviders`) e `app/jest.setup.ts` (mocks nativos)
- Guia oficial do RNTL para IA: `app/node_modules/@testing-library/react-native/docs/guides/llm-guidelines.md`
- E2E (Maestro): `app/.maestro/*.yaml`, rodar com `maestro test .maestro --env APP_ID=<id do app>`. A CI do iOS roda esses flows: **se a tela inicial mudar, atualize o `smoke.yaml`**, senão a CI quebra
- Descrição de PR: `.github/pull_request_template.md`

Organização de `app/src/`:
- `app/`: providers e navegação
- `features/` (`auth`, `schedule`, `reportCard`, `students`): tela, componentes e hook de cada funcionalidade. **Uma feature não importa outra**
- `shared/`: `theme` (tokens do Restyle), `ui` (componentes base), `data` (repositório), `session`, `utils`
- Fluxo dos dados: tela → hook → repositório → JSON. A tela nunca lê o JSON direto. O repositório traduz os campos do JSON (português) para o modelo do app (inglês)

## Fluxo de trabalho (Spec-Driven Development)
1. **Spec** (`docs/specs/NNN-nome/spec.md`): o quê e por quê, com critérios de aceite. Nada de código antes.
2. **Plano** (`plan.md`): como fazer, alternativas e riscos. **Gate 1: o desenvolvedor aprova antes de qualquer código.**
3. **Tarefas** (`tasks.md`): passos pequenos e verificáveis.
4. **Implementação**: uma tarefa por vez, com testes, diff pequeno e commit próprio.
5. **Validação**: lint, tipos, testes, E2E, emulador e medição contra o Figma.
6. **Revisão**: o desenvolvedor lê o diff e confere os critérios de aceite. **Gate 2: OK para abrir o PR.**
7. **Liberação**: CI verde no Android e no iOS. **Gate 3: OK para o merge.**
8. **Encerramento**: atualizar `docs/roadmap.md`, o "Log de decisões" do plano e `docs/ai-log.md`; criar um ADR se a decisão vale para o projeto todo. Depois, fechar a conversa e abrir outra para a próxima spec.

## Regras para o agente
- Responder em português e explicar as decisões de forma simples: o desenvolvedor vai apresentar e defender cada escolha.
- Mostrar um plano antes de alterar arquivos e não alterar nada sem aprovação.
- **Parar e perguntar antes de:** abrir PR, fazer merge, adicionar dependência ou tomar decisão de arquitetura. Plano aprovado libera os commits da spec, não o PR.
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
- Um assunto por commit, sem código provisório ou sem uso. Commits pequenos, em português, no formato `tipo: descrição` (feat, fix, refactor, docs, test, chore).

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
- **Android 17 (API 37, nosso targetSdk)**: o app em modo debug precisa da permissão de **rede local** para falar com o Metro. Sem ela, fecha com "Unable to load script". Testar no Android 14 (dia a dia) e no 17 (conferência final).

## Segurança
- Nenhum segredo no repositório. Usar `.env` fora do Git, com `.env.example` documentado.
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

## Ambiente do desenvolvedor
- Windows, sem Mac: o iOS é validado **somente pela CI** (simulador no macOS do GitHub Actions, com print e vídeo).
- Caminho do projeto curto, por causa do limite de 260 caracteres do Windows no build C++.
- 16 GB de RAM: fechar programas pesados antes do build e usar um emulador por vez.
- Versões travadas: React Native 0.89.1, CLI 21.1.2, Node 22, JDK 17, Android SDK 37, NDK 28.2.
