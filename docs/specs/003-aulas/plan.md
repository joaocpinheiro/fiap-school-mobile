# Plano 003: Aulas do dia

- **Status:** concluído

## Abordagem
De baixo para cima, como no login: dados → datas → rodapé → hook → tela → animações. Nenhuma dependência nova: o `bottom-tabs` já está instalado.

## Decisões
| Decisão | Alternativa descartada | Por quê |
|---|---|---|
| `getSchedule(rm)` no repositório, separado do login | Trazer a agenda junto com o aluno | Uma agenda com defeito não derruba o login, e numa API seria outra chamada |
| Dia repetido é dado inválido: a tela mostra o erro | Juntar os dois dias, ou mostrar só o primeiro | A lista teria duas opções iguais, e a segunda abriria as aulas da primeira. O boletim já trata assim o ano repetido |
| `RepositoryProvider` em `shared/data`, usado pela sessão e pelos hooks | Importar o repositório direto no hook | Os testes trocam a fonte de dados num lugar só, e o boletim vai usar o mesmo caminho |
| Cabeçalho fixo acima das abas; rola só o que está abaixo | Um cabeçalho dentro de cada tela | Está sempre visível, como pede o enunciado, e não pisca na troca de aba |
| Rodapé próprio sobre o `bottom-tabs` | Rodapé padrão da biblioteca | Medidas exatas do Figma, mantendo a navegação e a acessibilidade da biblioteca |
| Lista de dias aberta por cima do conteúdo, fora da área rolável, com altura máxima | Dentro do `ScrollView`, ou um `Modal` | No Android, toque fora do componente pai é ignorado. Em tela pequena a lista não passa do rodapé: o que sobra rola dentro dela |
| Sem espaço para a lista (menos de 96), o campo sobe para o alto da área antes de ela abrir | Deixar como estava | Em 320 × 568 com a fonte no máximo, o cabeçalho ocupa quase tudo, e a lista abria sem altura |
| Lista de dias fecha quando a aba perde o foco | Deixar aberta | A aba continua montada. Aberta e escondida, ela prenderia o botão voltar do Android |
| Fonte do sistema com teto de 1,2 no campo do dia, na lista de dias e no rodapé; caixas crescem se precisar | Altura fixa sem teto | Acima disso o texto vazaria da caixa do Figma |
| Indicador de carregando só depois de 200 ms | Mostrar na hora | Resposta rápida não faz o indicador piscar. O hook serve também ao boletim |
| Tela travada enquanto a lista está aberta | Lista acompanhar a rolagem | A posição da lista é medida na abertura e vale até fechar |
| Linhas da lista com 36 de altura, a linha inteira tocável | Linhas de 44 | **Desvio aprovado:** o passo de 36 é do Figma, e fica abaixo dos 44 do `AGENTS.md`. Folga de toque por fora não ajudaria: as linhas são coladas e uma invadiria a outra |
| Nomes de meses e dias escritos no app | `Intl` | O texto do `Intl` pode variar entre Android e iOS, e o formato do Figma é fixo |
| Ilustração em vetor, refeita das medidas da imagem | A imagem do Figma (328×290 px) | Ficaria borrada em telas 3x. Posições, tamanhos e cores vieram dos pixels da imagem; o degradê segue a diagonal, de opaco a transparente |
| Sem atraso simulado na agenda | Esperar, como no login | Trocar de dia deve ser imediato. O indicador só aparece se a busca demorar |
| Título e erro com botão em `shared/ui` (`SectionTitle`, `ErrorState`) | Repetir em cada tela | O boletim usa os dois |
| Aba BOLETIM abre só com o título | Esperar a spec 004 para criar a aba | O rodapé precisa das duas abas desde já |

## Pequenas diferenças dentro do próprio Figma
| No Figma | No app |
|---|---|
| Aulas começam em x = 40, 43 e 46 | Todas em 40 |
| O último dia da lista fica 2 px mais abaixo que os outros | Espaço igual entre todos (36) |
| AGENDA está 5,5 px à esquerda do centro da sua metade e 1 px acima de BOLETIM | Cada aba centralizada na sua metade, na mesma altura (ícone a 12 do topo, como BOLETIM) |
| A lista de dias começa em x = 26, e o campo, em 24 | A lista alinhada ao campo (24 a 390) |

## Animações
- **Lista:** as aulas entram em sequência, de baixo para cima, a cada troca de dia.
- **Dias:** o painel aparece e some suavemente, e a seta gira ao abrir e fechar.
- **Dia sem aulas:** a ilustração entra com um leve aumento, e o texto logo depois.
- **Rodapé:** a cor da aba muda aos poucos, e as telas trocam com transição suave.
- Com "reduzir movimento" ligado, o Reanimated não move nada; a troca de abas é desligada por código.

## Riscos
- **Android:** toque fora dos limites do componente pai é ignorado (resolvido: painel fora da área rolável).
- **iOS × Android:** o rodapé soma a área da barra de gestos, com a mesma cor.
- **iOS:** só a CI valida. O E2E `schedule.yaml` roda lá junto com o `smoke.yaml`.

## Tarefas
- [x] **T1:** dados: modelo, validação da agenda, `getSchedule` e `RepositoryProvider`
- [x] **T2:** datas: hoje, dia inicial e texto do dia
- [x] **T3:** rodapé com as duas abas e cabeçalho fixo
- [x] **T4:** hook da agenda e tela com carregando, erro, vazio e lista
- [x] **T5:** escolha do dia
- [x] **T6:** ilustração e animações
- [x] **T7:** E2E: ver as aulas, trocar de dia e de aba
- [x] **T8:** medição contra o Figma e teste em tela pequena

## Conferência com o Figma
Medido no emulador com a mesma tela do Figma (414×736), descontando a safe area. Posição do topo de cada elemento, em px:

| Elemento | Figma | App |
|---|---|---|
| "AGENDA" | 246 | 246 |
| Texto do campo do dia | 314 | 313,7 |
| Primeiro dia da lista | 369 | 368,7 |
| Sexto dia da lista | 549 | 548,7 |
| Último dia da lista (espaço igualado) | 587 | 584,7 |
| Ilustração | 372 | 372 |
| Ícones, a partir do topo do rodapé | 11 e 12 | 12 |
| Textos, a partir do topo do rodapé | 42 | 42,3 |

As aulas seguem as medidas das camadas do Figma: 59 entre uma e outra, marcador em x = 40 e texto em x = 56.
