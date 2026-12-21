# Spec 010: Modo claro

- **Status:** implementada

## Objetivo
O app só tem o tema escuro, que cansa a vista em ambiente claro e não agrada a todos. O Figma só tem esse tema: o modo claro é uma **proposta de design**, com a paleta derivada das cores do Figma e o contraste conferido. O escuro continua sendo o app padrão.

## Escopo
- **Dentro:** um tema claro com os mesmos tokens do escuro. O app abre no escuro, e um ícone no cabeçalho alterna entre escuro e claro na hora; o app lembra a escolha ao reabrir. Vale para todas as telas, a barra de status, o logo, os ícones, a ilustração do dia sem aulas e o indicador de puxar para atualizar.
- **Fora:** seguir o modo claro ou escuro do celular, escolha do tema na tela de login (ela não tem cabeçalho), abertura (splash) clara, qualquer mudança no tema escuro e prints do modo claro no README.

## Critérios de aceite
- [x] **CA-01 (escuro intacto):** sem escolha feita, o app abre no escuro, em qualquer modo do celular, idêntico ao de hoje, exceto pelo ícone novo no cabeçalho: os tokens escuros não mudam.
- [x] **CA-02:** com o claro escolhido, login, escolha do aluno, aulas, boletim, troca de aluno, erro e dia sem aulas usam os tokens claros. Nenhuma cor fica fixa no escuro.
- [x] **CA-03 (troca com a tela aberta):** trocar o tema não reabre a tela, não volta ao login e não perde o dia, o ano ou o trimestre aberto.
- [x] **CA-04 (contraste):** no tema claro, todo texto tem contraste de pelo menos 4,5:1 com o fundo em que aparece, e linhas e ícones de pelo menos 3:1. O turquesa do Figma (`#29F4D5`) não é usado como texto sobre fundo claro.
- [x] **CA-05 (barra de status):** os ícones da barra de status ficam legíveis nos dois temas.
- [x] **CA-06 (abertura):** a abertura (nativa e animada) é sempre a escura do Figma. Com o claro escolhido, a tela clara aparece no fim da animação.
- [x] **CA-07:** as animações continuam respeitando "reduzir movimento" nos dois temas.
- [x] **CA-08:** os cinco E2E de antes passam, e o novo do tema também.
- [x] **CA-09 (ícone):** tocar no ícone do tema, no cabeçalho, alterna entre escuro e claro na hora, sem alerta, em todas as telas, e a escolha continua ao reabrir o app. O ícone mostra o tema em uso (lua no escuro, sol no claro), e o leitor de tela diz o que o toque faz: "Mudar para o tema claro" ou "Mudar para o tema escuro".
- [x] **CA-10 (sair):** a escolha do tema continua depois de SAIR: é do aparelho, não do responsável.

## Regras
- O padrão é o escuro do Figma; o modo do celular não muda o app.
- A escolha não é dado sensível, mas fica no Keychain, que o app já usa: sem dependência nova.
- As medidas, fontes e animações são as mesmas nos dois temas; só as cores mudam.
- Cor sempre do tema. O lint também barra ler cor do tema fora de um componente (`theme.colors`), porque essa cor não muda com o tema.
- Figma: só o tema escuro. A paleta clara e o ícone no cabeçalho são desvios aprovados e ficam registrados no plano.
