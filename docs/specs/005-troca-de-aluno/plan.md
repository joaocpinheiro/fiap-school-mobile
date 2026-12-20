# Plano 005: Troca de aluno

- **Status:** concluído

## Abordagem
De baixo para cima: sessão → cabeçalho → tela de escolha → navegação → animações. As aulas e o boletim não mudam: as duas telas já recomeçam quando o aluno muda. Nenhuma dependência nova.

## Decisões
| Decisão | Alternativa descartada | Por quê |
|---|---|---|
| O cabeçalho recebe a ação `onSwitchStudent` de quem o usa (`MainTabs`) | O cabeçalho navegar sozinho | `shared` não pode conhecer as telas do app. Ele só avisa do toque; quem navega é `app/` |
| Tela de escolha como modal de tela cheia na pilha principal | Uma aba, ou um componente por cima | Fica fora do rodapé, como pede o enunciado, e o voltar do Android já funciona |
| A sessão informa que acabou de haver um login com mais de um aluno, e `MainTabs` abre a tela | Guardar essa informação no aparelho | Só o login liga o aviso. Reabrir o app nunca pergunta de novo |
| Trocar na hora e salvar em segundo plano | Esperar salvar para trocar | A resposta é imediata, e uma falha ao salvar não atrapalha |
| "SAIR" espera um salvamento em andamento antes de apagar | Apagar direto | Sem isso, sair logo após trocar poderia deixar a sessão gravada depois da limpeza |
| Título e cartões no meio da altura, contando da safe area até o fim da tela | Posição fixa a partir do topo | É o que o Figma mostra: 209 acima e 209 abaixo. A posição é a do Figma quando a tela tem 736 de altura além da safe area; em telas mais baixas, o conjunto sobe junto com o centro |
| Ampliação da fonte do cabeçalho limitada a 1,1× (o rodapé usa 1,2×) | Sem limite, ou 1,2× | Em 320 de largura com a fonte do sistema em 1,3×, "TROCAR PERFIL" encostava no logo. Medido no emulador |
| Cartão lido como uma frase só ("Rafael da Silva, 7EF - RM 12567 - Matutino"), com o estado selecionado | Textos soltos | Faz sentido no leitor de tela, e o E2E encontra igual no Android e no iPhone |

## Medidas do Figma (px, quadro de 414×736)
| Elemento | Posição e tamanho | Estilo |
|---|---|---|
| "FECHAR" | letras em x 297 a 365, y 22,7 | Bold 16 turquesa |
| "X" | quadro de 24 em x 374, y 16; traços de x 377 a 395 | traço de 2, pontas redondas |
| Título, em duas linhas | caixa em y 209, altura 58 | Regular 24, linha de 29 |
| Cartões | x 16, y 331 e 437, 382×90, espaço de 16 | fundo `card`, raio 8; selecionado com borda turquesa de 1, por dentro |
| Nome no cartão | x 32, 16 abaixo do topo | Medium 16, maiúsculas |
| Turma, RM e período | x 32, 18 abaixo do nome | Regular 16 |
| "TROCAR PERFIL" | letras em x 233 a 331, y 19,3; 24 antes de "SAIR" | Regular 12 |

## Diferenças em relação ao Figma (aprovadas)
Tudo igual ao Figma. Só mudam dois pontos que são erro de desenho, e não intenção:

| No Figma | No app | Por que é erro |
|---|---|---|
| "2EM - RM 12568..." começa 3 px à esquerda | Alinhado em x 32 | O nome da Joana e os dois textos do Rafael estão em 32 |
| Título à esquerda do centro: 1ª linha 5,7 px, 2ª linha 2,7 px | Centralizado | A diferença entre as linhas (3 px) é a de um espaço sobrando no fim da 1ª. O resto da tela é simétrico |

## Animações
- **Tela:** sobe ao abrir e desce ao fechar; com "reduzir movimento", só aparece e some.
- **Título e cartões:** entram em sequência. O cartão tocado recebe a borda antes de a tela descer.

## Riscos
- **iOS:** abrir um modal enquanto a tela de login ainda está saindo pode falhar. Conferir no vídeo da CI; se falhar, usar uma tela comum com a mesma animação.
- **E2E:** os três fluxos atuais entram com o Gustavo, que tem dois alunos, e vão parar na tela de escolha.
- **Tela estreita:** em 320 de largura com fonte grande, as duas ações podem encostar no logo. Limitar a ampliação, como no rodapé.

## Tarefas
- [x] **T1:** sessão: trocar de aluno, aviso de escolha após o login e "SAIR" seguro, com testes unitários
- [x] **T2:** cabeçalho com "TROCAR PERFIL", com testes
- [x] **T3:** tela de escolha e cartão do aluno em `features/students`, com testes
- [x] **T4:** navegação: abrir após o login e pelo cabeçalho, fechar e voltar, com testes de integração
- [x] **T5:** animações
- [x] **T6:** E2E: login comum aos fluxos num arquivo só, ajuste dos três atuais e o fluxo da troca (escolher, reabrir, trocar, fechar e sair)
- [x] **T7:** medição contra o Figma, tela pequena, fonte grande e "reduzir movimento"

## Conferência com o Figma
Medido no emulador com 414 de largura e 736 de altura além da safe area. Posição do topo, em px, já sem a safe area. O Figma vem de prints 3x, então a precisão é de cerca de 0,5 px:

| Elemento | Figma | App |
|---|---|---|
| "FECHAR", y e x | 22,7 e 297,3 | 22,3 e 297,7 |
| "X" (18×18), y e x | 19 e 377 | 19 e 377 |
| Título, 1ª e 2ª linha, y | 214 e 243 | 214,3 e 243,3 |
| Título, 1ª e 2ª linha, x | 113 e 61,3 | 118,7 e 64 (centralizado) |
| Cartões (382×90), y | 331 e 437 | 331 e 437 |
| Nome e turma do 1º cartão, y | 351,7 e 389 | 351,3 e 388,7 |
| Nome e turma do 2º cartão, y | 457,7 e 495 | 457,3 e 494,7 |
| Nome e turma do 2º cartão, x | 31,7 e 29,3 | 32 e 32,3 (alinhado) |
| "TROCAR PERFIL", y e x | 19,3 e 233 | 19,7 e 233,7 |
| "SAIR" e ícone, x | 355,7 e 388 | 356,3 e 388 |

Também conferido no emulador: o voltar do Android só fecha a escolha, depois do login e pelo "TROCAR PERFIL"; em 320×568 com fonte 2×, a rolagem chega ao último aluno e o "FECHAR" continua visível; em 320 de largura com fonte 1,3×, sobram 9 px entre o logo e "TROCAR PERFIL"; com as animações do sistema desligadas, o E2E da troca passa.
