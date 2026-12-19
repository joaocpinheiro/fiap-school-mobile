# Spec 005: Troca de aluno

- **Status:** implementada

## Objetivo
Deixar o responsável com mais de um aluno escolher de quem quer ver as aulas e o boletim, e trocar quando quiser.

## Escopo
- **Dentro:** tela de escolha do aluno, "TROCAR PERFIL" no cabeçalho, abertura automática depois do login, último aluno lembrado ao reabrir o app.
- **Fora:** cadastro ou edição de aluno, foto, busca na lista.

## Critérios de aceite
- [x] **CA-01:** dado um responsável com mais de um aluno, quando faço login, então a tela de escolha abre por cima das aulas, com o primeiro aluno destacado.
- [x] **CA-02:** dado um responsável com um aluno só, ou sem alunos, quando faço login, então vou direto para as aulas, e o cabeçalho mostra só "SAIR".
- [x] **CA-03:** dado mais de um aluno, então o cabeçalho mostra "TROCAR PERFIL" e "SAIR" nas duas abas; "TROCAR PERFIL" abre a tela de escolha com o aluno atual destacado.
- [x] **CA-04:** na tela de escolha, vejo o nome completo, a turma, o RM e o período de cada aluno.
- [x] **CA-05:** quando escolho outro aluno, então a tela fecha e continuo na mesma aba, com o cabeçalho, as aulas e o boletim dele. O dia e o ano voltam ao início.
- [x] **CA-06:** quando toco no aluno já destacado, então a tela só fecha; o dia e o ano que eu tinha escolhido ficam como estavam.
- [x] **CA-07:** quando toco em "FECHAR" ou uso o voltar do Android, então nada muda. Logo após o login, fico com o primeiro aluno.
- [x] **CA-08:** quando reabro o app sem ter saído, então vou direto para as aulas do último aluno escolhido, sem a tela de escolha.
- [x] **CA-09:** quando saio e entro de novo, então a tela de escolha abre outra vez, com o primeiro aluno destacado.
- [x] **CA-10 (erro):** quando a escolha não pode ser salva no aparelho, então a troca acontece mesmo assim, sem mensagem.
- [x] **CA-11 (erro):** quando as aulas ou o boletim de um aluno não podem ser lidos, então vejo "TENTAR DE NOVO" e ainda consigo trocar de aluno.
- [x] **CA-12:** com muitos alunos, tela pequena ou fonte grande, a lista rola e "FECHAR" continua visível.

## Regras
- A tela de escolha não tem estados de carregando nem de erro: os alunos já vieram no login. Também não tem estado vazio, porque só abre com mais de um aluno.
- A tela aparece sozinha só depois de um login. Se o app for fechado com ela aberta, vale o primeiro aluno, e ela não volta ao reabrir.
- "SAIR" apaga tudo, inclusive o último aluno, mesmo logo depois de uma troca.
- Se o último aluno não estiver mais vinculado, abre no primeiro da lista.
- A tela não faz parte do rodapé (enunciado) e mostra só "FECHAR", sem o cabeçalho (Figma).
- Com "reduzir movimento" ligado, as animações não se movem.
- Figma: quadro "Mudança de aluno" e componente "Ações" do cabeçalho, nas versões com "TROCAR PERFIL" e "SAIR" e só com "SAIR".
