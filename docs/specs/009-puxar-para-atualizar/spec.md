# Spec 009: Puxar para atualizar

- **Status:** implementada

## Objetivo
O responsável abre o app e vê as aulas e o boletim do momento em que a tela carregou. Se a escola lança uma nota ou muda uma aula depois disso, hoje ele precisa sair e entrar de novo. Arrastar a tela para baixo é o gesto que todo celular conhece para buscar os dados de novo.

## Escopo
- **Dentro:** arrastar para baixo nas telas de aulas e de boletim recarrega os dados do aluno escolhido, com o indicador nativo do sistema (`RefreshControl`, do próprio React Native). Vale com a agenda ou o boletim carregados, vazios ou com erro.
- **Fora:** atualização automática (de tempos em tempos ou ao voltar para o app), vibração ao puxar (exigiria dependência nativa), puxar na tela de troca de aluno e cache dos dados.

## Critérios de aceite
- [x] **CA-01:** dado o aluno com aulas na tela, quando o responsável arrasta a tela para baixo, então o indicador nativo gira, a lista atual continua na tela, e ao terminar aparecem os dados novos.
- [x] **CA-02:** o mesmo da CA-01 na tela de boletim.
- [x] **CA-03 (o que estava escolhido):** depois de atualizar, continuam o dia e o ano escolhidos e os trimestres abertos. Se o dia ou o ano escolhido não existir mais, a tela volta para a escolha inicial (o dia de hoje ou o próximo com aulas; o ano mais recente).
- [x] **CA-04 (erro na atualização):** dado que já há dados na tela, quando a atualização falha, então os dados continuam, o indicador para e aparece a mensagem "Não foi possível atualizar. Puxe a tela para tentar de novo.". A mensagem some na próxima atualização que der certo.
- [x] **CA-05 (vazio e erro):** com a agenda ou o boletim vazios, ou com o erro da primeira carga, puxar a tela também busca de novo. O botão "TENTAR DE NOVO" continua funcionando como hoje.
- [x] **CA-06 (carregando):** durante a atualização, não aparece o indicador do meio da tela (o da primeira carga); só o do topo. Puxar de novo enquanto atualiza não dispara outra busca.
- [x] **CA-07 (troca de aluno):** se o responsável troca de aluno durante a atualização, a resposta atrasada é descartada e nunca mostra dados do aluno anterior.
- [x] **CA-08 (lista aberta):** com a lista de dias ou de anos aberta, puxar a tela não atualiza.
- [x] **CA-09 (cor):** o indicador usa a cor de destaque do tema (turquesa), sem cor solta no código.

## Regras
- Os dados vêm pelos hooks `useSchedule` e `useReportCards`, que passam pelo repositório. A tela nunca lê o JSON ou o Firebase direto.
- Com o JSON (padrão), os dados vêm do próprio app: a atualização termina num instante e traz o mesmo conteúdo. É com o Firebase que ela traz dado novo, porque cada leitura vai ao Firestore, sem cache.
- Erro na atualização não apaga dados bons: tirar da tela o que o responsável já via, por uma falha de rede, seria pior do que mostrar dados de alguns minutos atrás.
- O indicador é o nativo de cada sistema (Android e iOS têm aparências diferentes, de propósito).
- Figma: não há quadro para o gesto nem para a mensagem de falha na atualização. A mensagem usa o estilo de texto `feedback`, que já é do tema. Desvio registrado no plano.
