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

## Stack
- React Native CLI 0.89.1 (sem Expo) + TypeScript
- **Restyle**: tema com tokens de cor, espaço e tipografia
- **React Navigation 7**: pilha nativa, rodapé e modal
- **Reanimated 4**: animações fora da thread de JavaScript
- **Context + useReducer**: sessão e aluno selecionado, sem biblioteca extra
- **react-native-keychain**: sessão no Keychain/Keystore
- **react-native-svg**: logo e ícones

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
yarn android    # terminal 2, com emulador aberto ou aparelho conectado
```
> **Android 17 ou mais novo:** na primeira execução em modo debug, o sistema pede permissão para "encontrar dispositivos na rede local". Toque em **Permitir** e recarregue o app (R, R): é assim que o app conversa com o Metro. Alternativa: `adb shell pm grant com.fiapschool android.permission.ACCESS_LOCAL_NETWORK`.

### iOS (macOS)
```bash
cd app
yarn install --frozen-lockfile
bundle install
cd ios && bundle exec pod install && cd ..
yarn start          # terminal 1
yarn ios        # terminal 2
```

## Usuários para testar
Os dados são fictícios. Os dois primeiros vêm do JSON da FIAP, e o último existe só no app, para mostrar o caso sem alunos.

| Responsável | CPF | Senha | O que dá para ver |
|---|---|---|---|
| Gustavo | 969.294.560-04 | 123456 | Dois alunos: escolha depois do login e "TROCAR PERFIL". O Rafael também tem o boletim de 2024 |
| Adelaide | 508.795.670-07 | 987654 | Uma aluna só: vai direto para as aulas |
| Marina | 000.000.000-00 | 123456 | Nenhum aluno vinculado |

## Qualidade
```bash
cd app
yarn lint
yarn typecheck
yarn test
```
A CI (GitHub Actions) roda tudo isso a cada push e também:
- compila o **APK de release** (artefato **app-android-release**), que dá para instalar direto no celular ou no emulador;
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
