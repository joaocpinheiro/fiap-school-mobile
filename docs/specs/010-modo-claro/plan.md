# Plano 010: Modo claro

- **Status:** concluído

## Abordagem
O `theme.ts` passa a ter `darkTheme` (o de hoje, sem mudar nenhum valor) e `lightTheme` (mesmos espaços e fontes, outras cores). Um provider em `shared/theme` lê o tema guardado no Keychain (`dark` se não houver) e o entrega ao Restyle. O ícone do cabeçalho (lua no escuro, sol no claro) alterna entre os dois e guarda a escolha. Os 7 lugares que liam `theme.colors` num `StyleSheet` (cor presa a um tema) passam a ler do `useTheme`. A barra de status e a navegação seguem o tema em uso. A abertura e a parte nativa continuam escuras.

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
| Escuro por padrão; o toque no ícone alterna, sem alerta | Seguir o modo do celular, com alerta de três opções (primeira versão) | Decidido pelo desenvolvedor depois de ver a primeira versão no emulador: o app é escuro, como o Figma, e o claro é uma escolha de quem usa |
| Ícone de 16, 24 antes do "TROCAR PERFIL", com toque de 44 × 48 pelo `hitSlop` | Item na troca de aluno; ícone de 24 numa caixa de 48 | É o único lugar em todas as telas logadas. O ícone tem o tamanho do texto das ações (12) e do ícone do SAIR (10); a caixa de 48 empurraria as ações e passaria da largura em 360 |
| Escolha no Keychain, que fica depois de SAIR | AsyncStorage | Sem dependência nova; o tema é do aparelho, não do responsável |
| `primary` claro `#067464` | Turquesa do Figma | O turquesa tem 1,4:1 no branco; este passa de 4,5:1 em todos os fundos claros |
| Abertura sempre escura (nativa e animada) | Abertura clara com o claro escolhido | A splash nativa aparece antes do JavaScript e não sabe do tema escolhido. A animada continua a nativa; só o remendo que esconde o logo da tela de baixo usa o fundo do tema em uso |
| Parte nativa sem mudança (cores, `Info.plist`, splash do iOS) | Variantes claras nativas (primeira versão, desfeita) | Com o escuro fixo, a parte nativa não muda; some o risco da abertura do iPhone, que só a CI vê |
| O app espera o tema guardado antes de aparecer | Abrir no escuro e trocar depois | A leitura leva milissegundos, com a splash nativa na tela; sem esperar, quem escolheu o claro veria o escuro piscar |

## Riscos
- **iOS:** sem Mac, o tema claro só é visto pelo E2E `theme.yaml` na CI.
- **Abertura com o claro escolhido:** começa escura e a tela aparece clara no fim da animação; o logo, que vem turquesa, passa ao turquesa escuro no último instante.
- **Barra de navegação do Android:** os ícones seguem o tema do Android, que continua escuro; com os três botões e o tema claro, podem ficar claros sobre o fundo claro. Na navegação por gestos, o Android ajusta sozinho.
- **Cabeçalho mais cheio:** cabe em 414 e em 360 com a fonte em 1,1×. Em telas de 320 (iPhone SE da 1ª geração) a linha passa uns 15 da largura: limitação conhecida.
- **Prazo:** se a CI não estiver verde até as 10h, a 010 fica de fora e a `main` segue com a 009.

## Tarefas
- [x] **T1:** `darkTheme` e `lightTheme`; testes unitários: escuro igual ao de hoje e contraste dos pares da tabela (CA-01, CA-04).
- [x] **T2:** provider do tema, barra de status e navegação; os 7 usos de `theme.colors` trocados por `useTheme`; regra do lint. Testes de integração nos dois temas (CA-02, CA-03, CA-05).
- [x] **T3:** ícone no cabeçalho, escolha no Keychain, E2E novo (`theme.yaml`) (CA-09, CA-10).
- [x] **T4 e T5 (desfeitas):** a parte nativa seguia o modo do celular; com o escuro como padrão, voltou ao que era.
- [x] **T7:** ajuste pedido pelo desenvolvedor: escuro por padrão, toque alternando sem alerta, abertura sempre escura (CA-01, CA-06, CA-09).
- [x] **T6:** conferência no Android, roadmap, README e registro aqui (CA-07, CA-08).

## Conferência
Feita em 21/12/2026, na versão de release com o JSON:
- **Primeira versão (seguia o celular, com alerta):** 6 de 6 E2E no Android 14 e no 17, nos modos claro e escuro do celular, antes do ajuste.
- **Versão final, Android 14 com o celular no modo claro:** os seis E2E (os cinco de antes e o `theme.yaml`) passaram, 6 de 6: o app abriu no escuro mesmo com o celular no claro (CA-01, CA-08), o toque trocou para o claro sem alerta, e a escolha continuou ao reabrir e depois de SAIR (CA-09, CA-10).
- **Abertura com o claro escolhido:** a splash sai escura, e a tela aparece clara, com o sol no cabeçalho e a barra de status com ícones escuros (CA-05, CA-06).
- **Claro:** login, aulas, boletim com trimestre e disciplina abertos, todos com os tokens claros (CA-02). A troca com a tela aberta mantém o ano e o trimestre (teste de integração, CA-03).
- **Escuro:** igual ao de antes da spec, com a lua no cabeçalho (CA-01). O teste do tema garante os mesmos valores do Figma.

Não conferido aqui: o iPhone, que só é visto pela CI (o `theme.yaml` passa pelo claro), a versão final no Android 17, "reduzir movimento" no aparelho (as animações não mudaram; os testes da splash cobrem o caso) e telas de 320 de largura.
