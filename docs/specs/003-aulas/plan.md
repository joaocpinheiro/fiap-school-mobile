# Plano 003: Aulas do dia

- **Status:** aprovado

## Abordagem
De baixo para cima, como no login: dados → datas → rodapé → hook → tela → animações. Nenhuma dependência nova: o `bottom-tabs` já está instalado.

## Decisões
| Decisão | Alternativa descartada | Por quê |
|---|---|---|
| `getSchedule(rm)` no repositório, separado do login | Trazer a agenda junto com o aluno | Uma agenda com defeito não derruba o login, e numa API seria outra chamada |
| `RepositoryProvider` em `shared/data`, usado pela sessão e pelos hooks | Importar o repositório direto no hook | Os testes trocam a fonte de dados num lugar só, e o boletim vai usar o mesmo caminho |
| Cabeçalho fixo acima das abas; rola só o que está abaixo | Um cabeçalho dentro de cada tela | Está sempre visível, como pede o enunciado, e não pisca na troca de aba |
| Rodapé próprio sobre o `bottom-tabs` | Rodapé padrão da biblioteca | Medidas exatas do Figma, mantendo a navegação e a acessibilidade da biblioteca |
| Lista de dias sobre o conteúdo, na própria tela | `Modal` do React Native | Acompanha a rolagem em telas pequenas e não exige calcular a posição |
| Nomes de meses e dias escritos no app | `Intl` | O texto do `Intl` pode variar entre Android e iOS, e o formato do Figma é fixo |
| Ilustração em vetor | A imagem do Figma (328×290 px) | Ficaria borrada em telas 3x. Mesma solução do logo, conferida contra a imagem |
| Sem atraso simulado na agenda | Esperar, como no login | Trocar de dia deve ser imediato. O indicador só aparece se a busca demorar |

## Pequenas diferenças dentro do próprio Figma
| No Figma | No app |
|---|---|
| Aulas começam em x = 40, 43 e 46 | Todas em 40 |
| O último dia da lista fica 2 px mais abaixo que os outros | Espaço igual entre todos (36) |
| AGENDA está 5,5 px à esquerda do centro da sua metade e 1 px acima de BOLETIM | Cada aba centralizada na sua metade, na mesma altura |

## Animações
- **Lista:** as aulas entram em sequência, de baixo para cima, a cada troca de dia.
- **Dias:** o painel abre e fecha com a seta girando.
- **Dia sem aulas:** a ilustração entra com um leve aumento.
- **Rodapé:** a cor da aba muda aos poucos, e as telas trocam com transição suave.

## Riscos
- **Android:** toque fora dos limites do componente pai é ignorado; o painel de dias precisa caber na área rolável.
- **iOS × Android:** o rodapé soma a área da barra de gestos, com a mesma cor.
- **Reduzir movimento:** o Reanimated já respeita; a transição das abas não, e será desligada por código.

## Tarefas
- [ ] **T1:** dados: modelo, validação da agenda, `getSchedule` e `RepositoryProvider`
- [ ] **T2:** datas: hoje, dia inicial e texto do dia
- [ ] **T3:** rodapé com as duas abas e cabeçalho fixo
- [ ] **T4:** hook da agenda e tela com carregando, erro, vazio e lista
- [ ] **T5:** escolha do dia
- [ ] **T6:** ilustração e animações
- [ ] **T7:** E2E: ver as aulas, trocar de dia e de aba
- [ ] **T8:** medição contra o Figma e teste em tela pequena

## Conferência com o Figma
A preencher na T8.
