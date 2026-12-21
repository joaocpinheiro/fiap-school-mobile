# FIAP School: app dos responsáveis

App para os responsáveis dos alunos da FIAP School acompanharem as aulas do dia e o boletim anual (notas e faltas). Desafio técnico de Mobile.

## Demonstração
Abertura, login, escolha do aluno, aulas de outro dia, boletim e troca de aluno, gravados na versão de release no Android 14:

<img src="docs/images/demonstracao.gif" width="280" alt="Vídeo do app: abertura animada, login, escolha do aluno, aulas, boletim e troca de aluno">

| Login | Escolha do aluno | Aulas | Boletim |
|---|---|---|---|
| <img src="docs/images/login.png" width="200" alt="Tela de login, com CPF e senha"> | <img src="docs/images/escolha-do-aluno.png" width="200" alt="Tela de escolha entre os dois alunos"> | <img src="docs/images/aulas.png" width="200" alt="Aulas do dia 17 de março, com horário e disciplina"> | <img src="docs/images/boletim.png" width="200" alt="Boletim com o 1º trimestre aberto, nota 9,5 e nenhuma falta em Língua Portuguesa"> |

## Funcionalidades
- **Abertura animada**: o logo vai do meio da tela até o lugar dele no login ou no cabeçalho
- **Login** com CPF e senha: máscara, carregamento, mensagem de erro e sessão mantida ao reabrir o app
- **Cabeçalho** com o responsável, o aluno (turma, RM e período), a troca de perfil e o botão de sair
- **Troca de aluno** para quem tem mais de um: a escolha abre depois do login e pelo "TROCAR PERFIL", e o último aluno é lembrado ao reabrir o app
- **Aulas do dia** com horário e disciplina, escolha do dia, aviso de dia sem aulas e nova tentativa em caso de erro
- **Boletim** por ano e trimestre, com nota e faltas de cada disciplina, escolha do ano e "-" para o que ainda não foi lançado
- **Puxar para atualizar** nas aulas e no boletim, com o indicador nativo: se falhar, os dados ficam na tela com um aviso
- **Modo claro**, uma proposta de design (o Figma só tem o escuro), com contraste conferido: o app abre no escuro, e o ícone do cabeçalho alterna entre escuro e claro, guardando a escolha
- **Rodapé** com as abas Agenda e Boletim
- **Animações** em todas as telas, respeitando a opção "reduzir movimento" do celular

### Onde o enunciado e o Figma diferem
O enunciado pede o cabeçalho em todas as telas autenticadas, mas no Figma a troca de aluno tem só o "FECHAR". Segui o Figma: ela abre por cima das aulas ou do boletim, que continuam com o cabeçalho. As outras suposições estão na [spec 000](docs/specs/000-visao-geral/spec.md).

O Figma só tem o tema escuro. O modo claro e o ícone do tema no cabeçalho são uma proposta de design: a paleta clara saiu das cores do Figma, com contraste de pelo menos 4,5:1 nos textos, e está no [plano 010](docs/specs/010-modo-claro/plan.md). O tema escuro não mudou.

## Dependências
React Native CLI (sem Expo) e TypeScript em modo estrito. Só entrou o que o app usa:

| Biblioteca | Versão | Para quê |
|---|---|---|
| `react-native` e `react` | 0.89.1 e 19.3.0 | Base do app |
| `@shopify/restyle` | 2.4.5 | Tema com as cores, os espaços e a tipografia do Figma |
| `@react-navigation/native`, `native-stack` e `bottom-tabs` | 7.x | Pilha de telas, modal de troca de aluno e rodapé |
| `react-native-screens` | 4.31.0 | Telas nativas, exigida pelo React Navigation |
| `react-native-safe-area-context` | 5.11.1 | Espaço da barra de status e da barra de gestos |
| `react-native-reanimated` | 4.8.1 | Animações fora da thread de JavaScript |
| `react-native-worklets` | 0.14.2 | Exigida pelo Reanimated 4 |
| `react-native-svg` | 15.16.2 | Logo, ícones e ilustração |
| `react-native-keychain` | 11.0.0 | Sessão guardada no Keychain (iOS) e no Keystore (Android) |

| `firebase` | 12.19.0 | Login e dados no Firebase, a fonte padrão ([ver abaixo](#firebase)). Só JavaScript, sem código nativo |

A sessão e o aluno selecionado usam Context + useReducer, do próprio React. No desenvolvimento: Jest e React Native Testing Library (testes), Maestro (E2E), ESLint e Prettier.

O motivo de cada escolha está em [`docs/decisions/`](docs/decisions/).

## Como rodar

### Requisitos
| Ferramenta | Versão usada |
|---|---|
| Node.js | 22 (ver `.nvmrc`) |
| Yarn | 1.22.22 (Classic) |
| JDK | 17 |
| Android SDK | Platform 37, Build-tools 37, NDK 28.2 (o Gradle baixa sozinho) |
| Xcode (iOS) | 26.6 (versão usada na CI) |
| Ruby + CocoaPods (iOS) | pelo `Gemfile` (Bundler) |

### Android
```bash
cd app
yarn install --frozen-lockfile
yarn start          # terminal 1
yarn android        # terminal 2, com emulador aberto ou aparelho conectado
```
> **Internet:** o app usa o Firebase do projeto. Sem internet, use o JSON do desafio (ver [Firebase](#firebase)).

> **Windows:** clone numa pasta de caminho curto, como `C:\dev`. O build em C++ falha com caminhos de mais de 260 caracteres.

> **Android 17 ou mais novo:** na primeira execução em modo debug, o sistema pede permissão para "encontrar dispositivos na rede local". Toque em **Permitir** e recarregue o app (R, R): é assim que o app conversa com o Metro. Alternativa: `adb shell pm grant com.fiapschool android.permission.ACCESS_LOCAL_NETWORK`.

### iOS (macOS)
```bash
cd app
yarn install --frozen-lockfile
bundle install
cd ios && bundle exec pod install && cd ..
yarn start          # terminal 1
yarn ios            # terminal 2
```

## Usuários para testar
Os dados são fictícios. Os dois primeiros vêm do JSON da FIAP, e o último existe só no app, para mostrar o caso sem alunos.

| Responsável | CPF | Senha | O que dá para ver |
|---|---|---|---|
| Gustavo | 969.294.560-04 | 123456 | Dois alunos: escolha depois do login e "TROCAR PERFIL". O Rafael também tem o boletim de 2024 |
| Adelaide | 508.795.670-07 | 987654 | Uma aluna só: vai direto para as aulas |
| Marina | 000.000.000-00 | 123456 | Nenhum aluno vinculado |

## Firebase
O app usa o **Firebase do projeto por padrão**: o login é feito pelo Firebase Authentication e os dados vêm do Cloud Firestore, fora do celular. É só clonar, rodar e entrar com os usuários da tabela acima; é preciso internet ([specs 008](docs/specs/008-firebase/spec.md) e [011](docs/specs/011-firebase-padrao/spec.md), [ADR 0011](docs/decisions/0011-firebase-padrao.md)).

A configuração web do Firebase (`app/src/shared/data/firebaseConfig.ts`) fica no repositório: ela não é segredo, porque vai dentro de todo app com Firebase. Quem protege os dados são as regras do Firestore (cada responsável lê só o próprio documento, e ninguém grava), e criar conta pelo app está desligado. A chave de administrador, que carrega os dados, nunca fica no repositório.

### Rodar com o JSON, sem internet
O JSON do desafio continua no app:
```bash
cd app
yarn firebase:config --clear                      # o app passa a usar o JSON
git checkout src/shared/data/firebaseConfig.ts    # volta ao Firebase
```
Não envie o arquivo com `null`: um teste falha de propósito. A CI gera os dois APKs: **app-android-release** (Firebase) e **app-android-release-json**.

### Com o seu próprio projeto do Firebase
Para usar outro projeto (o plano gratuito Spark basta):

1. **Criar o projeto** em [console.firebase.google.com](https://console.firebase.google.com) (o Analytics pode ficar desligado).
2. **Authentication** → Sign-in method → ative **E-mail/senha**. Em Settings → User actions, desmarque **Enable create (sign-up)**: as contas são criadas só pelo script.
3. **Firestore Database** → criar banco em **modo de produção** (tudo bloqueado até o script publicar as regras).
4. **Configurações do projeto → Seus apps → Web (`</>`)**: registre um app e copie o objeto `firebaseConfig` para um arquivo JSON **fora do repositório**, por exemplo `C:\firebase\firebase-config.json`:
   ```json
   { "apiKey": "...", "authDomain": "...", "projectId": "...", "storageBucket": "...", "messagingSenderId": "...", "appId": "..." }
   ```
5. **Configurações do projeto → Contas de serviço → Gerar nova chave privada.** Guarde o arquivo **fora do repositório** (o script recusa uma chave dentro dele). Ela é um segredo de administrador.
6. **Carregar os usuários, os dados e as regras.** O script cria as três contas da tabela acima, grava um documento por responsável (sem CPF, e-mail nem senha) e publica as regras: cada responsável lê só o próprio documento, e ninguém grava.
   ```bash
   cd firebase
   yarn install --frozen-lockfile
   # bash/macOS; no PowerShell: $env:GOOGLE_APPLICATION_CREDENTIALS = "C:\firebase\admin-key.json"
   GOOGLE_APPLICATION_CREDENTIALS=/caminho/admin-key.json yarn load
   # Prova as regras no Firebase, entrando como dois responsáveis
   # PowerShell: $env:FIREBASE_CONFIG = Get-Content C:\firebase\firebase-config.json -Raw
   FIREBASE_CONFIG="$(cat /caminho/firebase-config.json)" yarn check-rules
   ```
   Depois da carga, apague a chave no Google Cloud (IAM e administrador → Contas de serviço → `firebase-adminsdk` → Chaves). Para carregar de novo, gere outra.
7. **Ligar o app ao Firebase e rodar** como em "Como rodar":
   ```bash
   cd app
   yarn firebase:config /caminho/firebase-config.json
   ```
   Para voltar ao Firebase do projeto: `git checkout src/shared/data/firebaseConfig.ts`.
8. **Recomendado:** no Google Cloud (APIs e serviços → Credenciais), restrinja a chave web às APIs **Identity Toolkit**, **Token Service** e **Cloud Firestore**. A chave vai dentro do app, como em todo app com Firebase: quem protege os dados são as regras.

Como ele se comporta:
- **Login por CPF, também com o Firebase.** O enunciado permite trocar o CPF por e-mail quando se usa o Firebase. Mantive o CPF na tela, com a máscara, como no Figma e no modo JSON: o app fica igual nos dois modos, com os mesmos usuários. Por dentro, o CPF vira o e-mail `<cpf>@responsavel.fiapschool.test` (domínio reservado, que não recebe e-mail), e o Firebase Authentication entra por e-mail e senha, guardando a senha com hash.
- O login do Firebase fica no **Keychain/Keystore**, como a sessão: reabrir o app continua logado, e "SAIR" funciona sem internet.
- Sem internet, o login mostra "Não foi possível entrar agora", e as aulas e o boletim mostram o erro com "TENTAR DE NOVO". Puxar a tela para baixo lê de novo do Firestore; sem internet, o que já estava na tela fica, com um aviso. O app **nunca troca para o JSON sozinho**.
- Usa o `firebase` **12.19.0**, a última da linha 12: a 13 exige Node 24, e o projeto usa o Node 22. O SDK é só JavaScript (sem código nativo, sem mudar os Pods) e não é carregado no modo JSON.
- Testes do script: `cd firebase && yarn test`.

## Qualidade
```bash
cd app
yarn lint
yarn typecheck
yarn test
```
A CI (GitHub Actions) roda tudo isso em cada PR e na `main`, e também:
- compila o **APK de release** com o Firebase (artefato **app-android-release**), que dá para instalar direto no celular ou no emulador, e o com o JSON (**app-android-release-json**). Baixar exige estar logado no GitHub;
- compila o iOS, abre o app no **simulador do iPhone** e roda os testes **E2E (Maestro)**, guardando print, vídeo e resultado como evidência (artefato **evidencias-ios**);
- roda os mesmos E2E no iPhone duas vezes: com o Firebase, que é o padrão, e com o JSON. Também roda os testes do script `firebase/`.

E2E local (Android, com emulador aberto e app instalado): `cd app && maestro test .maestro --env APP_ID=com.fiapschool`.

## Validação do iOS
O iOS é validado pela CI: build no macOS do GitHub Actions e execução no simulador do iPhone, com print, vídeo e testes E2E. Não houve teste em iPhone físico. O motivo está no [ADR 0002](docs/decisions/0002-validacao-ios-via-ci.md).

## Arquitetura
Organizada por funcionalidade, com as camadas separadas ([ADR 0003](docs/decisions/0003-estrutura-e-versoes.md)):

```
app/src/
├─ app/        providers, navegação e abertura animada
├─ features/   uma pasta por funcionalidade: auth, schedule, reportCard, students
│              (tela, componentes e hook de cada uma; uma feature não importa outra)
└─ shared/     theme (tokens do Restyle), ui (componentes base), data (repositório),
               session (sessão e Keychain) e utils
```

O dado percorre sempre o mesmo caminho:

```
Tela  →  hook (useSchedule, useReportCards)  →  GuardianRepository (contrato)
                                                  ├─ Firebase (padrão)
                                                  └─ JSON embutido (sem internet)
```

- **Repositório com contrato** ([ADR 0004](docs/decisions/0004-dados-json-com-repositorio.md)): a tela nunca lê o JSON. O repositório valida os dados e traduz os campos do JSON (em português) para o modelo do app (em inglês). Trocar o JSON pelo Firebase mudou só a implementação do contrato: telas, hooks e sessão ficaram iguais.
- **Estado com Context e useReducer** ([ADR 0006](docs/decisions/0006-estado-com-context.md)), do próprio React: a sessão e o aluno escolhido. O resto fica nos hooks de cada tela.
- **Sessão no Keychain/Keystore** ([ADR 0008](docs/decisions/0008-sessao-no-keychain.md)), nunca no AsyncStorage. CPF e senha não são guardados.
- **Injeção por providers:** o repositório e o armazenamento da sessão chegam por props com valor padrão, e os testes trocam os dois por versões em memória.
- **Toda tela com dados trata carregando, vazio, erro (com "TENTAR DE NOVO") e sucesso.**

## Padrões de desenvolvimento
- **TypeScript estrito**, sem `any` no código do app. Código em inglês; textos da tela, comentários, documentação, testes e commits em português.
- **Tema único:** cores, espaços e fontes vêm do tema do Restyle, medidos no Figma.
- **Testes em três níveis:** unitários (dados, regras, hooks), de integração (telas com os providers de verdade, pela React Native Testing Library) e E2E (Maestro) nos fluxos principais. Os nomes dos testes citam o critério de aceite (CA-xx) da spec.
- **Commits pequenos, um assunto por commit**, no formato `tipo: descrição`, cada um com o código e os testes juntos.
- **O que a máquina confere sozinha** (`yarn lint`, a cada tarefa e na CI): uma feature importando outra, `shared` importando features, tela lendo o JSON, cor fora do tema e qualquer aviso. A `main` só aceita PR com a CI verde no Android e no iOS.

## Processo (Spec-Driven Development)
Cada funcionalidade nasceu de uma spec, nesta ordem: **spec** (o quê e por quê, com critérios de aceite) → **plano** (como, decisões, riscos e tarefas) → **aprovação** antes de qualquer código → **uma tarefa por vez**, com testes → **validação** (lint, tipos, testes, E2E, emulador e medição contra o Figma) → **PR com a CI verde** → registro das decisões. Uma IA ajudou a escrever código e documentação, seguindo o [`AGENTS.md`](AGENTS.md); as decisões e as aprovações de cada etapa foram minhas.

- Plano geral e status de cada spec: [`docs/roadmap.md`](docs/roadmap.md)
- Especificações, uma pasta por funcionalidade (`spec.md` e `plan.md`): [`docs/specs/`](docs/specs/)
- Decisões de arquitetura (ADRs): [`docs/decisions/`](docs/decisions/)
- Os prompts usados em cada etapa: [`docs/prompts-sdd.md`](docs/prompts-sdd.md)
- Regras para agentes de IA e para quem mantém o projeto: [`AGENTS.md`](AGENTS.md)
