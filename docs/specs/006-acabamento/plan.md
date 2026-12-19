# Plano 006: Acabamento

- **Status:** concluído

## Abordagem
A splash tem duas partes com o mesmo desenho, no mesmo lugar e do mesmo tamanho: uma nativa e parada, enquanto o app carrega, e outra em Reanimated, que assume e anima. Assim a troca não aparece. O resto são ajustes pequenos no que já existe. Nenhuma dependência nova.

## Decisões
| Decisão | Alternativa descartada | Por quê |
|---|---|---|
| Splash com recursos nativos e Reanimated | `react-native-bootsplash` | Faz o que precisamos sem mais código nativo para manter |
| Começar só com "FIAP" (182×49) e abrir "SCHOOL" depois | Logo inteiro desde o início | O Android 12 ou mais novo corta a splash num círculo de 192. "FIAP" cabe no tamanho do login; o logo inteiro teria de encolher |
| No Android, o mesmo desenho também no fundo da janela | Só a splash do sistema | Ela some antes de o JavaScript desenhar. O fundo cobre esse intervalo e atende o Android 7 ao 11 |
| No iPhone, manter a tela de abertura até o JavaScript desenhar (`customizeRootView`) e fixar o tema escuro | Só o `LaunchScreen` | Sem isso, o React Native mostra o fundo do sistema, branco no tema claro |
| Animação numa camada por cima da navegação, em `app/`, sem receber toques | Uma rota de splash | A tela de baixo já carrega enquanto isso, e o voltar do Android nunca cai na splash |
| Tirar a animação de saída que o Android 12 ou mais novo faz na splash | Deixar o padrão | Ela apaga o logo antes de mostrar o app, e ele parecia piscar. Visto no vídeo, quadro a quadro |
| Um remendo preto sobre o logo da tela de baixo, durante a animação | Esconder o logo de cada tela | Sem ele, os dois logos apareceriam juntos por um instante. Assim, as telas não precisam saber da splash |
| Ícone adaptável no Android, mais PNG para o 7; uma imagem de 1024 no iPhone | Só PNG | O celular recorta no formato dele, sem borda branca |
| Usuário sem alunos em `demoGuardians.json`, somado no repositório | Alterar o JSON da FIAP | O dado original fica intacto (spec 000) |
| Um `ErrorBoundary` do React em volta do app | Tratar em cada tela | Pega qualquer falha ao desenhar. Erros de dados continuam tratados na própria tela |
| Anunciar o erro com `AccessibilityInfo` nos dois sistemas | `accessibilityLiveRegion` | Não existe no iPhone, e o TalkBack não falava a mensagem: ela entra na tela junto com o texto |
| Levar o leitor de tela à lista 100 ms depois de ela abrir | Na mesma hora | Na mesma hora, o TalkBack ignorou o pedido e foi para "Trocar perfil" |
| Fundo preto atrás da navegação | Trocar o fundo da janela depois de abrir | Sem ele, o logo da abertura aparecia no meio da tela ao entrar e ao sair. Assim, não precisa de código nativo |
| Travar em pé pelo `AndroidManifest.xml` | Adaptar as telas deitadas | O Figma só tem o formato em pé, e o iPhone já é assim |

## Animações
- **Splash (1 s):** 0 a 0,35 s, "FIAP" desliza; 0,1 a 0,45 s, "SCHOOL" se abre; 0,5 a 0,9 s, o logo vai para o lugar; 0,65 a 1 s, a tela aparece.
- **Mensagens de erro e de vazio:** surgem suavemente, para todos os estados terem animação.

## Riscos
- **Pulo na troca da parte nativa para a animada:** tamanho ou centro diferente aparece na hora. Medir em vídeo no Android 14 e no 17, e em print no iPhone.
- **iOS:** sem Mac, o `LaunchScreen`, o ícone e o `SceneDelegate` só são testados na CI. Fazer essa parte cedo, e acrescentar à evidência um print do ícone. A abertura aparece no vídeo que a CI já grava.
- **E2E:** esconder o conteúdo atrás das listas muda o que o Maestro enxerga. Rodar os quatro fluxos depois da T6.
- **Tablet com Android 16 ou mais novo:** o sistema ignora o bloqueio de rotação em telas grandes.

## Tarefas
- [x] **T1:** ícone, nome do app e tela em pé, no Android e no iPhone
- [x] **T2:** splash nativa no Android e no iPhone, sem tela branca
- [x] **T3:** splash animada, com "reduzir movimento" e testes
- [x] **T4:** usuário sem alunos, com testes unitários e de integração, e README
- [x] **T5:** tela de erro inesperado, com testes
- [x] **T6:** acessibilidade: anúncio de erros, listas abertas e idioma do projeto iOS em português, com testes
- [x] **T7:** E2E do responsável sem alunos e os cinco fluxos no Android
- [x] **T8:** medição da splash e do ícone, tema claro, "reduzir movimento" e leitor de tela no emulador

## Conferência
O Figma não tem splash nem ícone. Vídeos da abertura vistos quadro a quadro, com o celular no tema claro:

| Item | Android 14 e 17 | iPhone (CI) |
|---|---|---|
| Nenhuma tela branca | ok | ok |
| "FIAP" da splash: 182 × 49, no meio da tela | 182,1 × 49,1 | ok, pelo vídeo |
| Logo do login, depois da animação | a 100 do topo, com 306 × 49, como no Figma | - |
| Animação até o login, sem piscar nem dobrar o logo | ok | ok |
| Animação até o cabeçalho, com sessão salva | ok | não filmada |
| Ícone e nome, sem corte | ok | ok |

Também conferido no Android 17: com as animações do sistema desligadas, nada anda e o logo só some; com a lista de dias aberta, a árvore do leitor de tela tem só o cabeçalho, as opções e o rodapé; o app não gira; os cinco E2E passam na versão de release. No iPhone, os cinco também passam na CI.

Com o TalkBack ligado no Android 17: o erro de login foi falado em todas as 4 tentativas, e a lista de dias recebeu o foco ao abrir e o devolveu ao campo ao fechar em 6 de 6.

Não conferido:
- **Voz e foco do VoiceOver:** a CI não testa o leitor de tela do iPhone. Por isso o CA-08 fica aberto na spec: no iPhone, o anúncio só tem teste unitário.
- **"Reduzir movimento" no iPhone:** conferido só no Android e por teste unitário.
- **Abertura no Android 7 a 11.**
