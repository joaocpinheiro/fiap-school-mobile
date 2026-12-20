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
- **Rodapé** com as abas Agenda e Boletim
- **Animações** em todas as telas, respeitando a opção "reduzir movimento" do celular

### Onde o enunciado e o Figma diferem
O enunciado pede o cabeçalho em todas as telas autenticadas, mas no Figma a troca de aluno tem só o "FECHAR". Segui o Figma: ela abre por cima das aulas ou do boletim, que continuam com o cabeçalho. As outras suposições estão na [spec 000](docs/specs/000-visao-geral/spec.md).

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

## API própria (opcional)
O app **não precisa** dela: por padrão, usa o JSON, e tudo acima funciona sem a pasta `api/`. A API é um servidor Node pequeno que mostra o app lendo os dados de um servidor, com a senha conferida fora do celular ([spec 007](docs/specs/007-api/spec.md), [ADR 0009](docs/decisions/0009-api-propria-opcional.md)). Ela lê os mesmos JSON do app, sem segunda cópia dos dados.

Pede **Node 22.18 ou mais novo** (`node -v`): o Node roda o TypeScript dela direto, sem build e sem instalar nada.

1. Ligar a API, num terceiro terminal:
   ```bash
   cd api
   yarn start          # http://localhost:3333, só para este computador
   ```
2. Apontar o app para ela: em `app/src/shared/data/apiConfig.ts`, troque `''` por `'http://localhost:3333'`. Não envie esse arquivo preenchido: um teste falha de propósito.
3. **Android:** `adb reverse tcp:3333 tcp:3333` (sem isso, `localhost` é o próprio celular). **iOS (simulador):** nada a fazer.
4. Rodar o app como em "Como rodar" e entrar com os mesmos usuários.

Como ela se comporta:
- Só vale no modo de desenvolvimento: a **release usa sempre o JSON**.
- Se a API cair, o app mostra o erro com "TENTAR DE NOVO" e **nunca troca para o JSON sozinho**. A dica com o comando para resolver aparece no log do app (React Native DevTools, tecla `j` no Metro, ou `adb logcat`), e não no terminal do Metro.
- O token vale 12 horas e fica na memória do servidor: reiniciar a API encerra as sessões, e é preciso sair e entrar de novo.
- Rotas, erros e regras no [contrato da spec 007](docs/specs/007-api/spec.md#contrato). Testes: `cd api && yarn install && yarn typecheck && yarn test` (o `yarn install` só traz o TypeScript, para conferir os tipos).
- Conferida no Android 14. Não testada no Android 17 nem no iPhone (a CI do iPhone roda o modo JSON).

## Qualidade
```bash
cd app
yarn lint
yarn typecheck
yarn test
```
A CI (GitHub Actions) roda tudo isso em cada PR e na `main`, e também:
- compila o **APK de release** (artefato **app-android-release**), que dá para instalar direto no celular ou no emulador. Baixar exige estar logado no GitHub;
- compila o iOS, abre o app no **simulador do iPhone** e roda os testes **E2E (Maestro)**, guardando print, vídeo e resultado como evidência (artefato **evidencias-ios**).

E2E local (Android, com emulador aberto e app instalado): `cd app && maestro test .maestro --env APP_ID=com.fiapschool`.

## Validação do iOS
O iOS é validado pela CI: build no macOS do GitHub Actions e execução no simulador do iPhone, com print, vídeo e testes E2E. Não houve teste em iPhone físico. O motivo está no [ADR 0002](docs/decisions/0002-validacao-ios-via-ci.md).

## Processo (Spec-Driven Development)
- Plano geral: [`docs/roadmap.md`](docs/roadmap.md)
- Especificações: [`docs/specs/`](docs/specs/)
- Decisões de arquitetura: [`docs/decisions/`](docs/decisions/)
- Regras para agentes de IA: [`AGENTS.md`](AGENTS.md)

> Antes do desafio, validei o ambiente e preparei modelos de documentação e de CI. O código do desafio começou na sexta-feira, 18/12/2026.
