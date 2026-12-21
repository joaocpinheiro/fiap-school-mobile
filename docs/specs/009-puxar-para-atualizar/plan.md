# Plano 009: Puxar para atualizar

- **Status:** concluído

## Abordagem
O `useAsyncData` (em `shared/utils`), que já busca os dados das duas telas, ganha `refresh`, `refreshing` e `refreshFailed`. A diferença para o `reload` de hoje: o `reload` volta para "carregando" e limpa a tela; o `refresh` mantém o que está na tela e só troca quando a resposta chega. `useSchedule` e `useReportCards` repassam esses três valores. Nas telas, o `ScrollView` de cada estado (pronto, vazio, erro) recebe um `RefreshControl` com a cor do tema, montado num só lugar em `shared/ui`.

## Decisões
| Decisão | Alternativa descartada | Por quê |
|---|---|---|
| `RefreshControl` do React Native | Biblioteca de "puxar" com animação própria | Vem no React Native, é o gesto nativo de cada sistema e não tem dependência nova nem código nativo |
| Erro na atualização mantém os dados e mostra uma linha de aviso | Trocar a tela pelo erro com "TENTAR DE NOVO" | Não apaga o que o responsável já via; o aviso diz o que aconteceu e como tentar de novo |
| Aviso no estilo `feedback` do tema, abaixo do título | Toast ou alerta | Sem dependência nova e sem janela por cima; desvio pequeno do Figma, que não tem esse estado |
| Cor: `colors` (Android) e `tintColor` (iOS) com `primary`; fundo do círculo no Android com `surface` | Cores padrão do sistema | Turquesa no círculo branco padrão do Android fica sem contraste; `surface` (#262626) é do tema |
| Uma busca de atualização por vez; resposta antiga descartada (cada busca leva um "bilhete", e só a do bilhete atual muda a tela) | Cancelar a busca | O repositório não tem cancelamento; descartar é o que o hook já faz hoje |
| Dia escolhido que sumiu volta ao inicial (`pickInitialDay`) | Mostrar "Sem aulas neste dia" | Hoje a agenda mostraria um dia que não existe mais na lista |
| Um passo novo no E2E da agenda: arrastar para baixo e conferir que as aulas continuam | Nenhum E2E | Não há Mac: é a única prova do gesto no iPhone, na CI |

## Riscos
- **iOS × Android:** o `RefreshControl` tem props diferentes por sistema (`colors`/`progressBackgroundColor` no Android, `tintColor` no iOS). No iOS só a CI vê; o passo do E2E cobre o básico.
- **Lista de dias/anos aberta:** o `ScrollView` já fica travado; o `RefreshControl` recebe `enabled={false}` (Android) e o gesto não chega a rolar no iOS. Conferir no emulador.
- **Testes:** o RNTL 14.1 tem `user.pullToRefresh(scrollView)`, que chama o `onRefresh` do `RefreshControl` (conferido na documentação dele).
- **E2E:** o arrastar não pode deixar a tela num estado que quebre os passos seguintes. Fica no fim do `schedule.yaml`.
- **Performance:** nada novo: a atualização faz a mesma leitura da primeira carga.

## Tarefas
- [x] **T1:** `useAsyncData` com `refresh`, `refreshing` e `refreshFailed`, e os dois hooks repassando. Testes unitários do hook (CA-04, CA-06, CA-07) primeiro.
- [x] **T2:** `RefreshControl` do tema e a linha de aviso em `shared/ui`; agenda com puxar nos três estados e o dia que sumiu voltando ao inicial. Testes de integração (CA-01, CA-03, CA-04, CA-05, CA-08, CA-09).
- [x] **T3:** o mesmo no boletim. Testes de integração (CA-02, CA-03, CA-04, CA-05).
- [x] **T4:** passo no `schedule.yaml`; 5 E2E na release no Android 14 e no 17; conferência manual com o Firebase: mudar uma nota no console (com o OK do desenvolvedor), puxar e ver a nota nova; sem internet, ver o aviso com os dados mantidos (só na release).
- [x] **T5:** roadmap, README (uma linha) e registro da conferência neste plano.

## Conferência
Feita em 21/12/2026, na versão de release:
- **Android 14 e Android 17, com o JSON:** os cinco E2E passaram (5 de 5 em cada um), já com o passo novo de puxar a tela no `schedule.yaml`. Nos dois, o gesto mostra o indicador turquesa no círculo escuro, e as aulas ficam na tela enquanto ele gira (CA-01, CA-09). No boletim, o trimestre aberto continua aberto (CA-02, CA-03). Com a lista de dias aberta, o gesto não mostra o indicador (CA-08).
- **Android 14, com o Firebase:** os cinco E2E passaram. Em modo avião, puxar mostra o aviso, e as aulas continuam na tela; com a internet de volta, puxar de novo tira o aviso (CA-04).
- **Figma:** o tema escuro e as medidas não mudam. O aviso de falha só aparece depois de uma falha: fica 16 abaixo do título, no estilo `feedback`, e empurra o campo do dia 56 para baixo (16 de espaço e duas linhas de 20). O indicador e o aviso não estão no Figma: ver Decisões.

Não conferido aqui: o iPhone, que só é visto pelos E2E da CI (o passo novo roda com o JSON e com o Firebase), e uma nota mudada no console do Firebase aparecendo ao puxar.
