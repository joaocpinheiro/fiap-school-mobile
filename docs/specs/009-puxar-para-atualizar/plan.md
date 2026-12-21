# Plano 009: Puxar para atualizar

- **Status:** aprovado

## Abordagem
O `useAsyncData` (em `shared/utils`), que já busca os dados das duas telas, ganha `refresh`, `refreshing` e `refreshFailed`. A diferença para o `reload` de hoje: o `reload` volta para "carregando" e limpa a tela; o `refresh` mantém o que está na tela e só troca quando a resposta chega. `useSchedule` e `useReportCards` repassam esses três valores. Nas telas, o `ScrollView` de cada estado (pronto, vazio, erro) recebe um `RefreshControl` com a cor do tema, montado num só lugar em `shared/ui`.

## Decisões
| Decisão | Alternativa descartada | Por quê |
|---|---|---|
| `RefreshControl` do React Native | Biblioteca de "puxar" com animação própria | Vem no React Native, é o gesto nativo de cada sistema e não tem dependência nova nem código nativo |
| Erro na atualização mantém os dados e mostra uma linha de aviso | Trocar a tela pelo erro com "TENTAR DE NOVO" | Não apaga o que o responsável já via; o aviso diz o que aconteceu e como tentar de novo |
| Aviso no estilo `feedback` do tema, abaixo do título | Toast ou alerta | Sem dependência nova e sem janela por cima; desvio pequeno do Figma, que não tem esse estado |
| Cor: `colors` (Android) e `tintColor` (iOS) com `primary`; fundo do círculo no Android com `surface` | Cores padrão do sistema | Turquesa no círculo branco padrão do Android fica sem contraste; `surface` (#262626) é do tema |
| Uma busca de atualização por vez; resposta antiga descartada (contador de buscas) | Cancelar a busca | O repositório não tem cancelamento; descartar é o que o hook já faz hoje |
| Dia escolhido que sumiu volta ao inicial (`pickInitialDay`) | Mostrar "Sem aulas neste dia" | Hoje a agenda mostraria um dia que não existe mais na lista |
| Um passo novo no E2E da agenda: arrastar para baixo e conferir que as aulas continuam | Nenhum E2E | Não há Mac: é a única prova do gesto no iPhone, na CI |

## Riscos
- **iOS × Android:** o `RefreshControl` tem props diferentes por sistema (`colors`/`progressBackgroundColor` no Android, `tintColor` no iOS). No iOS só a CI vê; o passo do E2E cobre o básico.
- **Lista de dias/anos aberta:** o `ScrollView` já fica travado; o `RefreshControl` recebe `enabled={false}` (Android) e o gesto não chega a rolar no iOS. Conferir no emulador.
- **Testes:** confirmar na T1 como o RNTL dispara o `onRefresh` (na dúvida, chamar a prop do `RefreshControl`). Não inventar API.
- **E2E:** o arrastar não pode deixar a tela num estado que quebre os passos seguintes. Fica no fim do `schedule.yaml`.
- **Performance:** nada novo: a atualização faz a mesma leitura da primeira carga.

## Tarefas
- [ ] **T1:** `useAsyncData` com `refresh`, `refreshing` e `refreshFailed`, e os dois hooks repassando. Testes unitários do hook (CA-04, CA-06, CA-07) primeiro.
- [ ] **T2:** `RefreshControl` do tema e a linha de aviso em `shared/ui`; agenda com puxar nos três estados e o dia que sumiu voltando ao inicial. Testes de integração (CA-01, CA-03, CA-04, CA-05, CA-08, CA-09).
- [ ] **T3:** o mesmo no boletim. Testes de integração (CA-02, CA-03, CA-04, CA-05).
- [ ] **T4:** passo no `schedule.yaml`; 5 E2E na release no Android 14 e no 17; conferência manual com o Firebase: mudar uma nota no console (com o OK do desenvolvedor), puxar e ver a nota nova; sem internet, ver o aviso com os dados mantidos (só na release).
- [ ] **T5:** roadmap, README (uma linha) e registro da conferência neste plano.

## Conferência com o Figma
O tema escuro e as medidas não mudam. O que é novo (indicador nativo e aviso de falha) não está no Figma: ver Decisões.
