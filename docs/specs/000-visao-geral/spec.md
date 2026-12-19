# Spec 000: Visão geral e escopo

- **Status:** aprovada
- **Data:** 2026-12-18

## Objetivo
Dar aos responsáveis dos alunos da FIAP School um app simples para ver **quais aulas o aluno tem no dia** e o **boletim anual**, com notas e faltas.

## Escopo
- **Dentro:**
  - Login com CPF e senha, com sessão mantida ao reabrir o app
  - Aulas de um dia, com navegação entre os dias da semana
  - Boletim por ano e trimestre, com navegação entre anos (bônus do enunciado)
  - Troca de aluno, quando o responsável tem mais de um
  - Cabeçalho, rodapé e animações em todas as telas
  - Android e iOS
- **Fora, de propósito:** recuperação de senha, cadastro, tema claro, notificações, edição de dados.
- **Opcional, só se o resto estiver pronto:** Firebase como segunda fonte de dados (spec 007).

## Specs do projeto
| Spec | Entrega | Prioridade |
|---|---|---|
| 001 | Fundação: projeto, tema, testes e CI | Obrigatório |
| 002 | Login, sessão e navegação | Obrigatório |
| 003 | Cabeçalho, rodapé e aulas | Obrigatório |
| 004 | Boletim | Obrigatório |
| 005 | Troca de aluno | Obrigatório |
| 006 | Acabamento: splash, ícone, erros, acessibilidade, E2E, README | Importante |
| 007 | Firebase | Diferencial |

## O que encontramos nos dados (JSON da FIAP)
- 2 responsáveis: um com 2 alunos e outro com 1. Os dois casos do cabeçalho estão cobertos.
- A agenda vai só de **16 a 22/03/2025**. Sábado e domingo vêm sem aulas.
- No 2º e 3º trimestre de 2025, `nota` e `faltas` vêm `null`. Exibir "-". Zero falta é "0", não "-".
- No 1º trimestre de 2025 da aluna Bianca **falta a disciplina Arte** (11 em vez de 12). Cada trimestre mostra a própria lista, sem supor que são iguais.
- Só o aluno Rafael tem boletim de 2024.

## Suposições
| Conflito ou lacuna | Decisão | Motivo |
|---|---|---|
| O enunciado pede cabeçalho em todas as telas autenticadas, mas o Figma da troca de aluno só tem "FECHAR" | Seguir o Figma | A troca é um modal sobre a tela, que continua com o cabeçalho |
| As telas do Figma só mostram "TROCAR PERFIL", mas há um componente com "SAIR" | "TROCAR PERFIL" + "SAIR"; com 1 aluno, só "SAIR" | O enunciado exige logout quando há login |
| A data de hoje não existe na agenda do JSON | Abrir em hoje, se existir; senão, no primeiro dia com aulas | Evita abrir numa tela vazia |
| Qual aluno abre depois do login | O último escolhido; senão, o primeiro da lista | Menos toques para quem usa todo dia |
| Responsável sem alunos não existe no JSON | Estado vazio próprio, com usuário de demonstração em arquivo separado do JSON da FIAP | Permite ver o cenário sem alterar o dado original |
| Tema claro não aparece no Figma | Só tema escuro | Fidelidade ao layout |
