# Plano 004: Boletim

- **Status:** concluído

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
| Ano sem trimestres mostra uma mensagem, com a escolha do ano funcionando | Tratar como erro | O ano pode estar só começando. Sem a mensagem, sobrava a tela vazia embaixo do campo |
| Nota e faltas lidas como uma frase só ("Língua Portuguesa: nota 9,5, faltas 0") | Quatro textos soltos | Faz sentido no leitor de tela, e o E2E encontra igual no Android e no iPhone |
| Nome da disciplina em maiúsculas só no estilo | Mudar o texto | O leitor de tela lê o nome normal, sem soletrar |
| Linha da disciplina com 37 de altura, inteira tocável | 44 | **Desvio aprovado:** é o passo do Figma, abaixo dos 44 do `AGENTS.md`, como nos dias da agenda |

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
- [x] **T1:** dados: modelo, validação do boletim e `getReportCards`
- [x] **T2:** texto da nota e das faltas
- [x] **T3:** lista suspensa e hook de busca em `shared`, com a agenda usando os dois
- [x] **T4:** hook do boletim e tela com carregando, erro, vazio e trimestres
- [x] **T5:** disciplinas, nota e faltas
- [x] **T6:** escolha do ano
- [x] **T7:** animações
- [x] **T8:** E2E: abrir trimestre e disciplina, ver "-", trocar de ano
- [x] **T9:** medição contra o Figma e teste em tela pequena

## Conferência com o Figma
Medido no emulador com a mesma tela do Figma (414×736), descontando a safe area (39,6, calibrada pelo título BOLETIM). Posição do topo, em px. O Figma vem de prints 3x, então a precisão é de cerca de 0,5 px:

| Elemento | Figma | App |
|---|---|---|
| Campo do ano (45 de altura) | 281 | 280,7 |
| Texto do campo, x | 28,7 | 28,3 |
| Lista de anos (88 de altura) | 333 | 332,7 |
| Texto da lista de anos, y e x | 353,7 e 34,3 | 353,1 e 34,3 |
| 1º, 2º e 3º trimestre (90 de altura) | 342, 448 e 554 | 341,7, 447,7 e 553,7 |
| Título "1º TRIMESTRE", y e x | 381 e 28 | 380,4 e 28 |
| Setas dos trimestres, x | 372 a 386 | 372 a 386 |
| Primeira disciplina (letras), passo de 37 | 452,7 | 452,4 |
| "Nota" e "Faltas" da primeira disciplina | 476,7 e 495 | 477,4 e 495,7 |
| Disciplina seguinte, com a primeira aberta (passo único de 77) | 530,7 | 529,4 |

Fontes: trimestre em Bold 16 turquesa; disciplina, nota e faltas em Medium 12 branco. O Medium foi escolhido pela espessura do traço (3,6 px nas letras de 12), igual à do Figma.

Dois ajustes saíram da medição: o campo do ano tem 12 de margem interna (a agenda tem 16), e a lista de anos, 18.

Também conferido no emulador: a agenda não mudou; com os três trimestres abertos, a rolagem chega à última disciplina; a lista de anos abre colada ao campo com a tela rolada; em 320 de largura e fonte 1,3×, o nome longo quebra antes da seta.
