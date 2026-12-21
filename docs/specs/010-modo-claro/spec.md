# Spec 010: Modo claro

- **Status:** implementada

## Objetivo
Quem usa o celular no modo claro abre o app e encontra uma tela toda preta, que destoa do resto do aparelho e cansa a vista em ambiente claro. O Figma só tem o tema escuro: o modo claro é uma **proposta de design**, com a paleta derivada das cores do Figma e o contraste conferido.

## Escopo
- **Dentro:** um tema claro com os mesmos tokens do escuro. O padrão é seguir o modo do celular (`useColorScheme`), e um botão no cabeçalho deixa escolher "Claro", "Escuro" ou "Padrão do celular", escolha que o app lembra ao reabrir. Vale para todas as telas, a barra de status, a splash nativa e a animada, o logo, os ícones, a ilustração do dia sem aulas, os alertas do sistema e o indicador de puxar para atualizar.
- **Fora:** escolha do tema na tela de login (ela não tem cabeçalho), qualquer mudança no tema escuro e prints do modo claro no README.

## Critérios de aceite
- [x] **CA-01 (escuro intacto):** no modo escuro (escolhido, ou pelo celular, ou sem modo definido), o app é idêntico ao de hoje, exceto pelo ícone novo do tema no cabeçalho: os tokens escuros não mudam.
- [x] **CA-02:** com o celular no modo claro, login, escolha do aluno, aulas, boletim, troca de aluno, erro e dia sem aulas usam os tokens claros. Nenhuma cor fica fixa no escuro.
- [x] **CA-03 (troca com o app aberto):** trocar o modo do celular, com "Padrão do celular" escolhido, muda as cores sem reabrir, sem voltar ao login e sem perder o dia ou o ano escolhido.
- [x] **CA-04 (contraste):** no tema claro, todo texto tem contraste de pelo menos 4,5:1 com o fundo em que aparece, e linhas e ícones de pelo menos 3:1. O turquesa do Figma (`#29F4D5`) não é usado como texto sobre fundo claro.
- [x] **CA-05 (barra de status):** os ícones da barra de status ficam legíveis nos dois modos.
- [x] **CA-06 (abertura):** a splash nativa e a animada usam a cor do modo, sem piscar a cor do outro modo na passagem de uma para a outra.
- [x] **CA-07:** as animações continuam respeitando "reduzir movimento" nos dois modos.
- [x] **CA-08:** os cinco E2E passam nos dois modos.
- [x] **CA-09 (botão):** tocar no ícone do tema, no cabeçalho, abre a escolha entre "Claro", "Escuro" e "Padrão do celular". A escolha vale na hora, em todas as telas, e continua ao reabrir o app. O leitor de tela anuncia o botão como "Tema: claro", "Tema: escuro" ou "Tema: padrão do celular".
- [x] **CA-10 (sair):** a escolha do tema continua depois de SAIR: é do aparelho, não do responsável.

## Regras
- O padrão é "Padrão do celular"; se o sistema não informar o modo, vale o escuro do Figma.
- A escolha não é dado sensível, mas fica no Keychain, que o app já usa: sem dependência nova.
- As medidas, fontes e animações são as mesmas nos dois modos; só as cores mudam.
- Cor sempre do tema. O lint também barra ler cor do tema fora de um componente (`theme.colors`), porque essa cor não muda com o modo.
- Figma: só o tema escuro. A paleta clara e o ícone no cabeçalho são desvios aprovados e ficam registrados no plano.
