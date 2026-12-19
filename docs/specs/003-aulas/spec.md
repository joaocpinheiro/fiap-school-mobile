# Spec 003: Aulas do dia

- **Status:** implementada

## Objetivo
Mostrar ao responsável quais aulas o aluno tem em um dia, com horário e disciplina, e deixar trocar de dia com poucos toques.

## Escopo
- **Dentro:** rodapé com AGENDA e BOLETIM, escolha do dia, lista de aulas, dia sem aulas.
- **Fora:** conteúdo do boletim (spec 004; aqui a aba abre só com o cabeçalho e o título), "TROCAR PERFIL" (spec 005), busca por outras semanas (os dados só têm uma).

## Critérios de aceite
- [x] **CA-01:** quando entro no app, então vejo a aba AGENDA selecionada e as aulas de um dia, cada uma com início, término e disciplina, na ordem do horário.
- [x] **CA-02:** dado que hoje está na agenda, então a tela abre em hoje; senão, no primeiro dia com aulas.
- [x] **CA-03:** quando toco no dia, então a lista de dias abre sobre o conteúdo, com todos os dias da agenda escritos como "17 de março, segunda-feira".
- [x] **CA-04:** quando escolho um dia, então a lista de dias fecha e aparecem as aulas dele.
- [x] **CA-05:** dada a lista de dias aberta, quando toco fora dela ou uso o voltar do Android, então ela fecha e o dia não muda.
- [x] **CA-06 (vazio):** dado um dia sem aulas, então vejo a ilustração e "Sem aulas neste dia".
- [x] **CA-07 (carregando):** enquanto a agenda carrega, vejo um indicador.
- [x] **CA-08 (erro):** quando a agenda não pode ser lida, então vejo uma mensagem e "TENTAR DE NOVO", que busca outra vez. O cabeçalho e o "SAIR" continuam funcionando.
- [x] **CA-09 (vazio):** dado um responsável sem alunos, ou um aluno sem agenda, então vejo uma mensagem que explica isso.
- [x] **CA-10:** quando toco em AGENDA ou BOLETIM, então a tela troca, a aba atual fica em destaque e o dia escolhido é mantido.
- [x] **CA-11:** em tela pequena (414×736), consigo rolar até a última aula e até o último dia da lista.

## Regras
- A data do JSON é lida por partes (ano, mês, dia), nunca com `new Date(texto)`, que no Brasil volta um dia.
- "Hoje" é a data do aparelho.
- Uma agenda com defeito não impede o login: ela só é lida e validada quando a tela pede.
- Com "reduzir movimento" ligado, as animações não se movem.
- Figma: página "Aulas", quadros "Sem aulas", "Dropdown com dias" e "Lista de aulas".
