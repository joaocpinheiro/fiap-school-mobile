# Plano 004: Boletim

- **Status:** aprovado

## Abordagem
O mesmo caminho da agenda: dados → hook → tela → animações. O que a agenda já resolveu (lista suspensa e busca de dados) vai para `shared`, e as duas telas passam a usar. Nenhuma dependência nova.

## Decisões
| Decisão | Alternativa descartada | Por quê |
|---|---|---|
| `getReportCards(rm)` no repositório, separado da agenda e do login | Uma busca com tudo do aluno | Um defeito no boletim não derruba as outras telas |
| Mover a lista suspensa para `shared/ui` (`DropdownTrigger`, `DropdownList` e o hook `useDropdown`) | Copiar para o boletim | Ela trata voltar do Android, troca de aba e tela pequena. Duas cópias seriam corrigidas em dobro |
| Um hook comum de busca (`useAsyncData`), usado por `useSchedule` e `useReportCards` | Repetir o hook | Descartar a resposta atrasada de outro aluno é fácil de errar, e fica num lugar só |
| Abrir e fechar com as transições de layout do Reanimated | Animar a altura, medida por código | Menos código, e o conteúdo fechado nem é montado: até 36 disciplinas a menos |
| Trimestres e disciplinas abertos guardados na tela, zerados ao trocar de ano | Manter aberto entre os anos | As listas são de outro ano, e a tela volta ao estado inicial do Figma |
| Nota e faltas lidas como uma frase só ("Língua Portuguesa: nota 9,5, faltas 0") | Quatro textos soltos | Faz sentido no leitor de tela, e o E2E encontra igual no Android e no iPhone |
| Nome da disciplina em maiúsculas só no estilo | Mudar o texto | O leitor de tela lê o nome normal, sem soletrar |
| Linha da disciplina com 37 de altura, inteira tocável | 44 | **Desvio a aprovar:** é o passo do Figma, abaixo dos 44 do `AGENTS.md`, como nos dias da agenda |

## Pequenas diferenças dentro do próprio Figma
| No Figma | No app |
|---|---|
| Espaço entre trimestres: 16 num quadro, 24 em outro; depois de uma lista aberta, 23 ou 7 | Sempre 16, e 22 a 23 depois de uma lista aberta |
| Disciplina aberta ocupa 79 ou 75 | Sempre 77 (a média; diferença de até 1 px na posição) |
| A seta da disciplina fica 2 px abaixo do texto quando fechada e 2 px acima quando aberta | Centralizada no texto: gira no lugar, sem pular |
| "3º TRIMESTRE" 5 px para dentro num quadro; campo do ano em x = 17 com a lista aberta | Alinhados aos outros (texto em 28, campo em 16) |
| A seta do ano não vira com a lista aberta | Vira, como na agenda |

## Animações
- **Trimestres:** entram em sequência ao abrir a tela e ao trocar de ano.
- **Abrir e fechar:** o conteúdo aparece suavemente, o que está abaixo desliza, e a seta gira.
- **Ano:** a mesma animação da lista de dias.

## Riscos
- **Regressão na agenda** ao mover código para `shared`: os testes e o E2E dela precisam passar sem mudar o que conferem.
- **iOS × Android:** transições de layout dentro de área rolável. Conferir no emulador e no vídeo da CI; se falhar, animar a altura.
- **E2E no iPhone:** botão é um elemento só. Buscar sempre pelo nome acessível completo.

## Tarefas
- [ ] **T1:** dados: modelo, validação do boletim e `getReportCards`
- [ ] **T2:** texto da nota e das faltas
- [ ] **T3:** lista suspensa e hook de busca em `shared`, com a agenda usando os dois
- [ ] **T4:** hook do boletim e tela com carregando, erro, vazio e trimestres
- [ ] **T5:** disciplinas, nota e faltas
- [ ] **T6:** escolha do ano
- [ ] **T7:** animações
- [ ] **T8:** E2E: abrir trimestre e disciplina, ver "-", trocar de ano
- [ ] **T9:** medição contra o Figma e teste em tela pequena

## Conferência com o Figma
Medido nos prints 3x dos quadros. A coluna do app é preenchida na T9. Posição do topo, em px:

| Elemento | Figma | App |
|---|---|---|
| Campo do ano (16 a 398 de largura, 45 de altura) | 281 | |
| Lista de anos (88 de altura, passo de 36) | 333 | |
| 1º trimestre (90 de altura, raio 8) | 342 | |
| 2º e 3º trimestre, fechados | 448 e 554 | |
| Primeira e última disciplina (letras), passo de 37 | 452,7 e 859,7 | |
| 2º trimestre, com o 1º aberto | 905 | |
| "Nota" e "Faltas" (letras) da primeira disciplina | 476,7 e 495 | |

Fontes: trimestre em Bold 16 turquesa; disciplina, nota e faltas em Medium 12 branco.
