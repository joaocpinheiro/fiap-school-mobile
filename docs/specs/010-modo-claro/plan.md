# Plano 010: Modo claro

- **Status:** aprovado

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
| Ícone de 24 (toque de 48) 24 antes do "TROCAR PERFIL" | Item na troca de aluno | É o único lugar em todas as telas logadas; quem tem um aluno só não abre a troca |
| Alerta nativo com as três opções | Tela ou menu próprio | Sem tela nova; no Android o alerta aceita três botões e fecha ao tocar fora |
| Escolha no Keychain, que fica depois de SAIR | AsyncStorage | Sem dependência nova; o tema é do aparelho, não do responsável |
| `primary` claro `#067464` | Turquesa do Figma | O turquesa tem 1,4:1 no branco; este passa de 4,5:1 em todos os fundos claros |
| Splash nativa e animada seguem o modo | Abertura sempre escura | A animada continua a nativa e cobre o logo da tela de baixo com a cor do fundo: com cores diferentes, piscaria |
| iOS: cores nomeadas com variante escura e o logo da splash como imagem "template" pintada com elas | Novos PNGs do logo | Sem gerar imagens nem Mac; só JSON e o storyboard |
| CI do iPhone: E2E com o JSON no modo escuro e com o Firebase no claro, com um print de cada | Só um modo | Cobre os dois modos no iPhone sem aumentar o tempo da CI |
| Sem modo informado → escuro | Claro | O Figma é escuro |

## Riscos
- **iOS:** sem Mac, a splash clara e os alertas só são vistos pelos prints da CI. Se a imagem "template" não for pintada na splash, o plano B é um PNG escuro do logo.
- **Android:** a barra de navegação de gestos e os alertas mudam de cor com o tema do Android (`DayNight`). Conferir no emulador com `adb shell cmd uimode night yes/no`.
- **Abertura com escolha diferente do celular:** a splash nativa só conhece o modo do celular. Se o app estiver em "Claro" e o celular no escuro, a abertura começa escura e a animada já vem clara. Limitação registrada.
- **Cabeçalho mais cheio:** medir com fonte grande se o ícone, "TROCAR PERFIL" e "SAIR" cabem nos 414.
- **Prazo:** se a CI não estiver verde até as 10h, a 010 fica de fora e a `main` segue com a 009.

## Tarefas
- [ ] **T1:** `darkTheme` e `lightTheme`; testes unitários: escuro igual ao de hoje e contraste dos pares da tabela (CA-01, CA-04).
- [ ] **T2:** provider pelo `useColorScheme`, barra de status e navegação; os 7 usos de `theme.colors` trocados por `useTheme`; regra do lint. Testes de integração nos dois modos (CA-02, CA-03, CA-05).
- [ ] **T3:** escolha do tema: guardada no Keychain, provider, ícone no cabeçalho com o alerta. Testes unitários e de integração e um E2E novo (`theme.yaml`) (CA-09, CA-10).
- [ ] **T4:** Android nativo: cores em `values` e `values-night`, tema `DayNight`. Conferência no emulador nos dois modos (CA-06).
- [ ] **T5:** iOS nativo: `Info.plist` sem o escuro forçado, cores nomeadas, splash; CI com um modo em cada E2E e print do claro.
- [ ] **T6:** E2E nos dois modos no Android 14 e 17, roadmap, README (uma linha) e registro aqui (CA-07, CA-08).

## Conferência com o Figma
O escuro deve ficar idêntico (CA-01), com o ícone novo medido no cabeçalho. O claro não tem quadro no Figma: medidas iguais às do escuro, cores pela tabela acima.
