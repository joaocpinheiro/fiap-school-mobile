# Spec 004: Boletim

- **Status:** implementada

## Objetivo
Mostrar ao responsável as notas e faltas do aluno em cada disciplina, por trimestre, e deixar consultar os anos anteriores.

## Escopo
- **Dentro:** escolha do ano (bônus do enunciado), trimestres que abrem e fecham, disciplinas que abrem e mostram nota e faltas.
- **Fora:** média, situação de aprovação e gráficos (não estão no enunciado nem no Figma); "TROCAR PERFIL" (spec 005).

## Critérios de aceite
- [x] **CA-01:** quando abro o BOLETIM, então vejo o ano mais recente escrito como "7EF - 2025" e os três trimestres fechados.
- [x] **CA-02:** quando toco num trimestre, então ele abre e mostra as disciplinas dele; tocando de novo, fecha. Mais de um pode ficar aberto.
- [x] **CA-03:** quando toco numa disciplina, então vejo a nota e as faltas dela; tocando de novo, some. Mais de uma pode ficar aberta.
- [x] **CA-04:** dada uma disciplina ainda sem avaliação, então nota e faltas aparecem como "-". Zero falta aparece como "0".
- [x] **CA-05:** quando toco no ano, então a lista abre sobre o conteúdo, com os anos do aluno do mais novo para o mais antigo.
- [x] **CA-06:** quando escolho outro ano, então a lista fecha e vejo a turma e os trimestres daquele ano, todos fechados.
- [x] **CA-07:** dada a lista de anos aberta, quando toco fora dela, uso o voltar do Android ou troco de aba, então ela fecha e o ano não muda.
- [x] **CA-08 (carregando):** enquanto o boletim carrega, vejo um indicador.
- [x] **CA-09 (erro):** quando o boletim não pode ser lido, então vejo uma mensagem e "TENTAR DE NOVO", que busca outra vez. A agenda, o cabeçalho e o "SAIR" continuam funcionando.
- [x] **CA-10 (vazio):** dado um responsável sem alunos, um aluno sem boletim ou um trimestre sem disciplinas, então vejo uma mensagem que explica isso.
- [x] **CA-11:** quando vou para a AGENDA e volto, então o ano e o que estava aberto são mantidos.
- [x] **CA-12:** em tela pequena (414×736), com tudo aberto, consigo rolar até a última disciplina.

## Regras
- A nota tem sempre uma casa decimal e vírgula: "9,5", "8,0", "10,0".
- Nota aceita: de 0 a 10. Faltas: número inteiro, a partir de 0. Fora disso, é erro de dados.
- Campo `null` ou ausente quer dizer "ainda não lançado", e não erro: muitas APIs omitem campos vazios.
- A turma vem do boletim, e não do cadastro: em 2024 o Rafael era do 6EF.
- Cada trimestre mostra a própria lista: no 1º trimestre da Bianca falta Arte.
- Aluno com um ano só vê o mesmo campo, e a lista abre com uma opção.
- Um boletim com defeito não derruba o login nem a agenda: só é lido quando a tela pede.
- Com "reduzir movimento" ligado, as animações não se movem.
- Figma: página "Boletim", quadros "Dropdown de ano fechado", "Dropdown de ano aberto", "Dropdown de trimestre aberto" e "Detalhes das notas e faltas".
