# Plano 006: Acabamento

- **Status:** aprovado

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
| Ícone adaptável no Android, mais PNG para o 7; uma imagem de 1024 no iPhone | Só PNG | O celular recorta no formato dele, sem borda branca |
| Usuário sem alunos em `demoGuardians.json`, somado no repositório | Alterar o JSON da FIAP | O dado original fica intacto (spec 000) |
| Um `ErrorBoundary` do React em volta do app | Tratar em cada tela | Pega qualquer falha ao desenhar. Erros de dados continuam tratados na própria tela |
| No iPhone, anunciar o erro com `AccessibilityInfo` | Só `accessibilityLiveRegion` | Essa propriedade só funciona no Android |
| Travar em pé pelo `AndroidManifest.xml` | Adaptar as telas deitadas | O Figma só tem o formato em pé, e o iPhone já é assim |

## Animações
- **Splash (1 s):** 0 a 0,35 s, "FIAP" desliza; 0,1 a 0,45 s, "SCHOOL" se abre; 0,5 a 0,9 s, o logo vai para o lugar; 0,65 a 1 s, a tela aparece.
- **Mensagens de erro e de vazio:** surgem suavemente, para todos os estados terem animação.

## Riscos
- **Pulo na troca da parte nativa para a animada:** tamanho ou centro diferente aparece na hora. Medir em vídeo no Android 14 e no 17, e em print no iPhone.
- **iOS:** sem Mac, o `LaunchScreen`, o ícone e o `SceneDelegate` só são testados na CI. Fazer essa parte cedo, e acrescentar à evidência um print da abertura e um do ícone.
- **E2E:** esconder o conteúdo atrás das listas muda o que o Maestro enxerga. Rodar os quatro fluxos depois da T6.
- **Tablet com Android 16 ou mais novo:** o sistema ignora o bloqueio de rotação em telas grandes.

## Tarefas
- [ ] **T1:** ícone, nome do app e tela em pé, no Android e no iPhone
- [ ] **T2:** splash nativa no Android e no iPhone, sem tela branca
- [ ] **T3:** splash animada, com "reduzir movimento" e testes
- [ ] **T4:** usuário sem alunos, com testes unitários e de integração, e README
- [ ] **T5:** tela de erro inesperado, com testes
- [ ] **T6:** acessibilidade: anúncio de erros, listas abertas e idioma do projeto iOS em português, com testes
- [ ] **T7:** E2E do responsável sem alunos e os cinco fluxos no Android
- [ ] **T8:** medição da splash e do ícone, tema claro, "reduzir movimento" e leitor de tela no emulador
