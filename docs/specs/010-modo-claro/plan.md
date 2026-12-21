# Plano 010: Modo claro

- **Status:** concluído

## Abordagem
O `theme.ts` passa a ter `darkTheme` (o de hoje, sem mudar nenhum valor) e `lightTheme` (mesmos espaços e fontes, outras cores). Um provider em `shared/theme` junta a escolha guardada (`system`, `light` ou `dark`, no Keychain) com o `useColorScheme` e entrega o tema ao Restyle. O cabeçalho ganha o ícone do tema (sol no claro, lua no escuro), que abre um alerta nativo com as três opções. Os 7 lugares que hoje leem `theme.colors` num `StyleSheet` (cor que não muda com o modo) passam a ler do `useTheme`. A barra de status, a navegação e os arquivos nativos (cores do Android com `values-night`, cores nomeadas do iOS) seguem o modo.

## Tokens (proposta de design)
| Token | Escuro (Figma) | Claro | Contraste no claro |
|---|---|---|---|
| `background` | `#000000` | `#FFFFFF` | — |
| `surface` | `#262626` | `#F2F2F2` | texto 18,8:1; `primary` 5,1:1 |
| `card` | `#4D4D4D` | `#E6E6E6` | texto 16,8:1; `primary` 4,6:1 |
| `primary` | `#29F4D5` | `#067464` | 5,7:1 no fundo (mesmo matiz do turquesa, mais escuro) |
| `brand` | `#ED145B` | `#ED145B` | 4,3:1 (só logo e ilustração, sem texto) |
| `violet` | `#8D2AFC` | `#8D2AFC` | 5,4:1 (só ilustração) |
| `text` | `#FFFFFF` | `#000000` | 21:1 |
| `textOnPrimary` | `#000000` | `#FFFFFF` | 5,7:1 sobre `primary` |
| `textDisabled` | `#777777` | `#C8C8C8` | 3,4:1 sobre `primary` (no escuro, 3,2:1; botão desabilitado não tem exigência) |
| `inputLine` | `#525252` | `#8C8C8C` | 3,4:1 (linha do campo) |
| `inputLineFilled` | `#FFFFFF` | `#000000` | 21:1 |
| `bullet` | `#CCCCCC` | `#737373` | 4,7:1 |

## Decisões
| Decisão | Alternativa descartada | Por quê |
|---|---|---|
| Padrão do celular, com botão no cabeçalho | Só seguir o celular | O Android recomenda a escolha no app (a Apple desaconselha); decidido pelo desenvolvedor |
| Ícone de 16, 24 antes do "TROCAR PERFIL", com toque de 44 × 48 pelo `hitSlop` | Item na troca de aluno; ícone de 24 numa caixa de 48 | É o único lugar em todas as telas logadas. O ícone tem o tamanho do texto das ações (12) e do ícone do SAIR (10); a caixa de 48 empurraria as ações e passaria da largura em 360 |
| Alerta nativo com as três opções | Tela ou menu próprio | Sem tela nova; no Android o alerta aceita três botões e fecha ao tocar fora |
| Escolha no Keychain, que fica depois de SAIR | AsyncStorage | Sem dependência nova; o tema é do aparelho, não do responsável |
| `primary` claro `#067464` | Turquesa do Figma | O turquesa tem 1,4:1 no branco; este passa de 4,5:1 em todos os fundos claros |
| Splash nativa e animada seguem o modo | Abertura sempre escura | A animada continua a nativa e cobre o logo da tela de baixo com a cor do fundo: com cores diferentes, piscaria |
| iOS: cor de fundo nomeada e o logo da splash com variante escura no catálogo de imagens (PNG claro gerado do original, só trocando a cor) | Logo como imagem "template" pintada pela cor | Há relatos de a tela de abertura ignorar a pintura de imagens "template"; variantes por modo são o caminho oficial do iOS 13 em diante |
| iOS: `UIViewControllerBasedStatusBarAppearance` continua `true` | Trocar para `false` | No React Native 0.89 é o `true` que deixa o `StatusBar` do JavaScript mandar na barra (conferido no `RCTStatusBarManager.mm`) |
| O app espera a escolha guardada antes de aparecer | Abrir no modo do celular e trocar depois | A leitura leva milissegundos, com a splash nativa na tela; sem esperar, a abertura poderia começar num tema e trocar para o outro |
| CI do iPhone: E2E com o JSON no modo escuro e com o Firebase no claro, com um print de cada | Só um modo | Cobre os dois modos no iPhone sem aumentar o tempo da CI |
| Sem modo informado → escuro | Claro | O Figma é escuro |

## Riscos
- **iOS:** sem Mac, a splash clara, os alertas e a barra de status só são vistos pelos E2E e prints da CI.
- **Android:** a barra de navegação de gestos e os alertas mudam de cor com o tema do Android (`DayNight`). Conferir no emulador com `adb shell cmd uimode night yes/no`.
- **Abertura com escolha diferente do celular:** a splash nativa só conhece o modo do celular. Se o app estiver em "Claro" e o celular no escuro, a abertura começa escura e a animada já vem clara. Limitação registrada.
- **Cabeçalho mais cheio:** cabe em 414 e em 360 com a fonte em 1,1×. Em telas de 320 (iPhone SE da 1ª geração) a linha passa uns 15 da largura: limitação conhecida.
- **Barra de navegação do Android com escolha diferente do celular:** os ícones da barra seguem o modo do celular (o React Native não controla essa barra). Na navegação por gestos, o Android ajusta sozinho; com os três botões, podem ficar claros sobre o fundo claro.
- **Prazo:** se a CI não estiver verde até as 10h, a 010 fica de fora e a `main` segue com a 009.

## Tarefas
- [x] **T1:** `darkTheme` e `lightTheme`; testes unitários: escuro igual ao de hoje e contraste dos pares da tabela (CA-01, CA-04).
- [x] **T2:** provider pelo `useColorScheme`, barra de status e navegação; os 7 usos de `theme.colors` trocados por `useTheme`; regra do lint. Testes de integração nos dois modos (CA-02, CA-03, CA-05).
- [x] **T3:** escolha do tema: guardada no Keychain, provider, ícone no cabeçalho com o alerta. Testes unitários e de integração e um E2E novo (`theme.yaml`) (CA-09, CA-10).
- [x] **T4:** Android nativo: cores em `values` e `values-night`, tema `DayNight`. Conferência no emulador nos dois modos (CA-06).
- [x] **T5:** iOS nativo: `Info.plist` sem o escuro forçado, cores nomeadas, splash; CI com um modo em cada E2E e print do claro.
- [x] **T6:** E2E nos dois modos no Android 14 e 17, roadmap, README (uma linha) e registro aqui (CA-07, CA-08).

## Conferência
Feita em 21/12/2026, na versão de release com o JSON:
- **Android 14 e Android 17:** os seis E2E (os cinco de antes e o `theme.yaml`) passaram no modo claro e no escuro: 6 de 6 em cada um dos quatro casos (CA-08, CA-09, CA-10).
- **Claro (Android 14):** abertura nativa branca com o logo em `#067464`, login, aulas, boletim com trimestre e disciplina abertos e o alerta do tema, todos com os tokens claros e a barra de status com ícones escuros (CA-02, CA-05, CA-06).
- **Troca com o app aberto (Android 14):** com "Padrão do celular", `cmd uimode night no` trocou a tela do escuro para o claro sem reabrir, e o dia 18 de março continuou escolhido (CA-03).
- **Escuro:** igual ao de antes da spec, com a lua nova no cabeçalho (CA-01). O teste do tema garante os mesmos valores do Figma.
- **Figma:** as medidas não mudam. O ícone do tema (16) fica 24 antes do "TROCAR PERFIL", como o espaço entre as ações do Figma.

Não conferido aqui: o iPhone, que só é visto pela CI (E2E com o JSON no escuro e com o Firebase no claro, mais um print da tela inicial em cada modo), "reduzir movimento" no aparelho (as animações não mudaram; os testes da splash cobrem o caso) e telas de 320 de largura.
