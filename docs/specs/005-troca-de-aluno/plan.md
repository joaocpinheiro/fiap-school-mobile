# Plano 005: Troca de aluno

- **Status:** aprovado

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
Medido no emulador (Android 17) com a tela do Figma: 414 de largura e 736 de altura além da safe area (calibrada pelo "X": 41,3). Posição do topo em px; a precisão é de cerca de 0,5 px:

| Elemento | Figma | App |
|---|---|---|
| "FECHAR" (letras): x, topo, largura | 297,3 · 22,7 · 67,7 | 297,7 · 22,4 · 67,7 |
| "X": x, topo, tamanho | 377,0 · 19,0 · 18 | 377,0 · 19,0 · 18 |
| Título, topo da 1ª e da 2ª linha | 214,0 e 243,0 | 213,7 e 242,7 |
| Título, x da 1ª e da 2ª linha | 113,0 e 61,3 | 118,7 e 64,0 (centralizado, como aprovado) |
| Cartões (382×90), topo | 331 e 437 | 330,4 e 436,4 |
| Nome e turma do 2º cartão, topo | 457,7 e 495,0 | 456,7 e 494,0 |
| Texto do 2º cartão, x | 31,7 e 29,3 | 32,0 e 32,3 (alinhado, como aprovado) |
| "TROCAR PERFIL": x, topo, largura | 233,0 · 19,3 · 98 | 233,7 · 19,7 · 97,7 |
| "SAIR" e ícone, x | 355,7 e 388,0 | 356,3 e 388,0 |

O desvio de 0,6 a 0,7 do cabeçalho vem do espaço entre "SAIR" e o ícone, de 4, medido na spec 002. A distância entre as duas ações ficou em 24,9 (Figma: 24,7).

Também conferido:
- **Botão voltar do Android:** logo após o login e pelo "TROCAR PERFIL", só fecha a escolha e fica com o aluno.
- **Tela pequena (320×568, fonte do sistema em 1,3×):** o título quebra em três linhas, os cartões crescem, e o "FECHAR" continua visível. O cabeçalho motivou o limite de 1,1×.
- **Sem movimento (animações do sistema em zero):** o E2E da troca passa inteiro. A aparência só com fade não foi vista a olho.
- **E2E no Android:** `reportCard`, `schedule`, `smoke` e `switchStudent` passam. No iPhone, só a CI vai dizer.
