# Spec 006: Acabamento

- **Status:** implementada

## Objetivo
Dar ao app a cara da FIAP School desde o ícone, e cobrir o que ainda falta: responsável sem alunos, erro inesperado e leitor de tela.

## Escopo
- **Dentro:** splash animada, ícone, nome do app, usuário de demonstração sem alunos, tela de erro inesperado, ajustes de acessibilidade, E2E do caso sem alunos.
- **Fora:** tela deitada e layout próprio para tablet (não existem no Figma), API própria, envio de erros para um serviço externo.

## Critérios de aceite
- [x] **CA-01:** quando abro o app, então vejo "FIAP" no centro, em fundo preto, sem nenhum instante de tela branca, mesmo com o celular no tema claro.
- [x] **CA-02:** quando o app termina de carregar, então "FIAP" desliza, a faixa "SCHOOL" se abre e o logo vai para o lugar dele: no login ou, com sessão salva, no cabeçalho das aulas. A animação dura até 1 segundo.
- [x] **CA-03:** com "reduzir movimento" ligado, então o logo completo aparece parado e só some suavemente.
- [x] **CA-04:** durante a animação, a tela de baixo já aceita toques, e o leitor de tela não lê a splash.
- [x] **CA-05:** na tela inicial do celular, vejo o ícone com "FIAP" e a faixa rosa, sem cortes, e o nome "FIAP School", no Android e no iPhone.
- [x] **CA-06 (vazio):** dado o usuário de demonstração sem alunos, quando faço login, então vejo "Este responsável ainda não tem alunos vinculados." nas aulas e no boletim, e o cabeçalho mostra só "SAIR".
- [x] **CA-07 (erro):** quando uma tela falha de forma inesperada, então vejo "Algo deu errado. Pode tentar novamente?" e "TENTAR DE NOVO", que recomeça o app, em vez de ele fechar.
- [ ] **CA-08:** quando aparece um erro no login, nas aulas ou no boletim, então o leitor de tela anuncia a mensagem no Android e no iPhone.
- [x] **CA-09:** com a lista de dias ou de anos aberta, o leitor de tela vai para a opção escolhida e não passa pelo conteúdo que está atrás. Ao fechar, ele volta ao campo.
- [x] **CA-10:** no celular, o app fica sempre em pé, no Android e no iPhone.
- [x] **CA-11:** o E2E cobre o responsável sem alunos, e os quatro fluxos atuais continuam passando.

## Regras
- O Figma não tem ícone nem splash. Os dois usam só o logo, as cores e a fonte dele, e o logo termina na posição já medida nas specs 002 e 003.
- O começo da splash é parado: o sistema ainda está abrindo o app, e o iPhone não permite animar nessa hora.
- A splash nunca segura o app de propósito: se ele já carregou, a animação começa.
- O usuário de demonstração fica em arquivo separado do JSON da FIAP, com CPF que não pode ser de ninguém (000.000.000-00) e senha 123456. Os dois vão para o README.
- A mensagem de erro inesperado não mostra detalhes técnicos, e o app não registra dados pessoais.
- "Carregando", "vazio", "erro" e "tentar de novo" das aulas e do boletim já existem (specs 003 e 004) e não mudam.
