# Plano 008: Firebase (opcional)

- **Status:** aprovado

## Abordagem
O app já fala com um contrato (`GuardianRepository`): o Firebase entra como mais uma implementação dele, e telas, hooks e `SessionProvider` não mudam. A primeira tarefa de código é uma prova: se o SDK não funcionar no React Native 0.89, paramos ali, e a API própria (spec 007, PR nº 14) segue como alternativa. Decisão de arquitetura no ADR 0010.

## Decisões
| Decisão | Alternativa descartada | Por quê |
|---|---|---|
| SDK em JavaScript (`firebase`) | `@react-native-firebase` (nativo) | Sem código nativo: não mexe nos Pods nem no build do iOS. O nativo exige o Firebase do iOS por Swift Package Manager e tem conflito relatado com o React Native 0.84 ou mais novo |
| `firebase` 12.19.0, a última da linha 12 | `firebase` 13 | A 13 exige Node 24.12, e o projeto trava o Node 22. A 12 tem tudo o que o app usa (provado na T2) |
| Firestore "lite" (`firebase/firestore/lite`) | Firestore completo | O app só lê: a versão lite faz cada leitura por HTTPS, sem conexão aberta nem cache offline, e é menor |
| Login do Firebase salvo num adaptador do Keychain, passado ao `getReactNativePersistence`, num item só | AsyncStorage; um item por chave | O AGENTS.md proíbe token no AsyncStorage, e evita uma dependência nativa. Um item só pode ser apagado de uma vez na reinstalação do iOS, como a sessão |
| `metro.config.js` sem mudança; uma declaração de tipo para o `getReactNativePersistence` | `resolveRequest` no Metro; desligar a leitura de `exports` | No `@firebase/auth` da 12.19.0, a versão de React Native vem antes da padrão, e o Metro já a escolhe (provado na T2). Os tipos públicos não declaram a função |
| CPF vira e-mail por dentro, e o `uid` do Firebase é o `id` do responsável | Trocar a tela para e-mail | Não muda tela, testes nem E2E. O `id` igual faz a sessão salva continuar valendo |
| Um documento por responsável (`responsaveis/{uid}`), com os alunos, a agenda e o boletim | Uma coleção por tipo de dado | Uma leitura traz tudo, e o app valida com o mesmo código do modo JSON |
| Regras: cada um lê só o próprio documento; ninguém grava | Só exigir login | Só exigir login deixaria qualquer responsável ler os outros |
| Configuração em `firebaseConfig.ts` com `null`; a CI preenche a partir de um segredo do GitHub | Arquivo de configuração no Git | Nenhuma chave no repositório (o GitGuardian acusaria). Mesmo padrão do `apiConfig.ts` da spec 007 |
| O APK com Firebase é um segundo artefato da CI | Trocar o APK de sempre | O APK com o JSON continua igual e testado. O do Firebase é um extra |
| Na CI do iPhone, os E2E rodam com o JSON e depois com o Firebase, no mesmo job | Só o modo JSON no iPhone | Prova o Firebase no iOS. Mesmo job, porque os dois atuais já são obrigatórios para o merge |
| Passos do Firebase na CI só rodam com o segredo presente | Exigir o segredo sempre | Os PRs do Dependabot não recebem segredos e não podem falhar por isso |
| Script de carga com `firebase-admin`, numa pasta própria (`firebase/`) | Carregar à mão no console | Repetível e conferível. A chave da conta de serviço fica fora do Git, e o script recusa uma chave dentro do repositório |
| Script em JavaScript, testado com `node --test`; regras provadas no Firebase de verdade (`yarn check-rules`) | TypeScript, como a `api/` da spec 007 | Nenhuma dependência além do `firebase-admin`. As versões internas do Firebase ficam fixadas (`resolutions`) nas que aceitam o Node 22 |

## Riscos
- **SDK no React Native:** resolução do Metro, funções que o Hermes não tem e a persistência do login. A T2 prova tudo isso no Android antes do resto.
- **iPhone:** sem código nativo, o build não muda, mas o Firebase só é visto pelos E2E da CI. O job do iPhone fica uns 10 minutos mais longo, e os E2E com o Firebase dependem da rede e do serviço do Google.
- **Segurança:** a configuração web do Firebase não é segredo, mas fica fora do Git. Restringir a chave no console. As regras são a proteção de verdade.
- **Rede:** a versão lite não tem tempo limite próprio: o repositório desiste em 10 segundos, como no resto do app.
- **Dependências novas:** `firebase` (no app, só JavaScript) e `firebase-admin` (só no script), aprovadas.

## Tarefas
Uma tarefa por vez, com os testes dela, e tudo verde antes da seguinte.
- [x] **T0 (você, no console):** projeto no plano gratuito, login por e-mail e senha, Firestore, app Web registrado, chave da conta de serviço guardada fora do repositório e segredo `FIREBASE_CONFIG` no GitHub.
- [x] **T1:** `refactor: separa achar o responsável e o aluno de validar os dados` (a mesma mudança da T1 da spec 007)
- [x] **T2:** prova no Android: Metro, login, persistência no Keychain e leitura do Firestore. Sem isso funcionando, paramos. (Funcionou no Android 17.)
- [x] **T3:** `feat: script que carrega os dados e as regras do Firestore` (CA-06; `yarn check-rules`: 7 de 7 no Firebase)
- [x] **T4:** `feat: configuração do Firebase fora do Git, com o JSON como padrão` (CA-01, CA-02)
- [x] **T5:** `feat: login do Firebase guardado no Keychain` (CA-08, CA-10)
- [x] **T6:** `feat: repositório que lê os dados do Firebase` (CA-04 a CA-11)
- [x] **T7:** `chore: CI gera o APK com o Firebase e roda os E2E do iPhone também com ele` (CA-03, CA-12)
- [x] **T8:** `docs: passo a passo do Firebase no README e no AGENTS.md`
- [x] **T9:** validação: cinco E2E no APK com o Firebase (Android 14 e 17) e na CI do iPhone; sem internet, reabrir e sair; clone novo seguindo só o README; `docs: registra a conferência do Firebase`

## Conferência
Feita em 20/12/2026, na versão de release com o Firebase (o mesmo passo da CI, simulado no computador):
- **Android 14 e Android 17:** os cinco E2E passaram (5 de 5 em cada um).
- **Sem internet (Android 17):** o boletim mostra o erro, e "TENTAR DE NOVO" carrega com a internet de volta; reabrir mostra o login sem apagar a sessão, e com a internet volta às aulas; "SAIR" funciona; o login mostra "Não foi possível entrar agora" (CA-07, CA-09, CA-10).
- **Regras:** `yarn check-rules` 7 de 7, também depois de restringir a chave web às APIs de login e do Firestore. Criar conta pela chave web é recusado (`ADMIN_ONLY_OPERATION`).
- **Clone novo** numa pasta curta, seguindo só o README, sem configurar o Firebase: lint, tipos, 315 testes do app e 11 do `firebase/`; o app compilou, abriu no Android 14 e entrou **em modo avião**, ou seja, com o JSON (CA-01).
- **Log:** o SDK não escreve no log do app, e nenhuma chave nem identificador do projeto está no código.

Não conferido aqui: o iPhone, que só é visto pelos E2E da CI (com o JSON e com o Firebase), e o Keychain da versão de release (o Android não deixa ler os dados de um app de release; o da versão de desenvolvimento foi conferido na T2).

Limitações conhecidas:
- Se o login passar dos 10 s e o Firebase completar depois, o login fica guardado, mas o app mostra o erro e pede para entrar de novo.
- O `firebase` 13 exige Node 24: um PR do Dependabot que suba para ele falha na instalação, e não deve entrar enquanto o projeto usar o Node 22.

