# Registro de uso de IA

Ferramenta principal: Claude Code. Regras seguidas: [`AGENTS.md`](../AGENTS.md).
Formato: o que pedi → o que a IA sugeriu → o que eu decidi e por quê.

| Data | Pedido | Sugestão da IA | Minha decisão | Por quê |
|---|---|---|---|---|
| 2026-12-16 | Validar o app no iOS | (Gemini) usar o EAS Build da Expo, mantendo o projeto CLI | Não adotei | Conferi na documentação da Expo: funciona com projeto CLI, mas instalar em aparelho exige a conta paga da Apple, o que a sugestão omitia. Ficou a validação pela CI (ADR 0002). |
| 2026-12-16 | Preparar o repositório para quem for clonar | (Claude) adicionar `.gitattributes` com LF | Aceitei | O Git no Windows converte para CRLF ao clonar, e o lint (Prettier) passaria a falhar. |
| 2026-12-18 | Escolher o gerenciador de pacotes | (Claude) npm | Escolhi Yarn | É o padrão da equipe da FIAP (ADR 0005). |
| 2026-12-18 | Escolher a fonte de dados | (Claude) JSON local atrás de um repositório | Aceitei | Roda sem configuração e deixa a troca por API ou Firebase preparada (ADR 0004). |
| 2026-12-18 | Escolher o estado global | (Claude) Context + useReducer | Comparei com Zustand; ficou Context | São dois dados que mudam pouco (ADR 0006). |
| 2026-12-18 | Testes com o Reanimated | (Claude) usar o resolver e depois o mock do worklets | Não funcionaram; ficou o resolver do Reanimated | A resposta estava no código da própria biblioteca, não na primeira suposição. |
| 2026-12-18 | Idioma do código | (Claude) manter em português, como o JSON | Mudei para inglês | É o padrão de desenvolvimento. A tradução fica num lugar só, o repositório. |
| 2026-12-18 | Provar navegação e animação cedo | (Claude) criar telas provisórias | Pedi para remover | Código descartável não deve entrar no histórico. |
| 2026-12-18 | Tamanho dos commits | (Claude) um commit só para a base do projeto | Pedi commits pequenos, um assunto por vez | Facilita a revisão. |
| 2026-12-18 | Cores do tema | (Claude) estimou três tons pela imagem | Conferidos no Figma | O texto desativado era outro cinza (`#777777`), e o rosa só existe dentro do logo. |
| 2026-12-18 | Logo mais escuro num print do login | (Claude) suspeitou primeiro de defeito na animação | Nenhuma mudança no código | A medição mostrou que era o foco de teclado físico do Android, causado pelo teste. Medir antes evitou uma correção inútil. |
| 2026-12-18 | Revisão do diff do login | (Claude) apontou que a CI sem assinatura poderia impedir o Keychain no iOS | Ajuste na CI: assinatura local no build do simulador | O app entraria, mas perderia a sessão ao reabrir (CA-06). |
| 2026-12-18 | Espaçamentos do login | (Claude) aproximou alguns valores do Figma, e o desvio acumulado chegou a 14 px | Pedi fidelidade total ao design | Passei a exigir medição do app contra o Figma em cada tela. |
| 2026-12-18 | Regras de arquitetura | (Claude) apontou que algumas só existiam no texto e dependiam de revisão manual | Pedi para virarem checagem | O ESLint passou a barrar import entre features e cor fora do tema; a medição do Figma virou script no repositório. |
| 2026-12-18 | Tamanho dos documentos | (Claude) três arquivos por spec, com seções repetidas | Pedi para simplificar: dois arquivos, de até uma página | Spec e plano precisam ser fáceis de ler e de revisar. |
| 2026-12-19 | Pequenos desalinhamentos dentro do Figma das aulas | (Claude) alinhar quatro pontos em vez de copiar o desvio | Perguntei se era julgamento dela; depois aprovei | Uma lista torta pareceria defeito do app. Cada diferença está no plano da spec 003. |
| 2026-12-19 | Fonte de dados para as telas | (Claude) um `RepositoryProvider` usado pela sessão e pelos hooks | Aceitei | Os testes trocam a fonte num lugar só, e o boletim usa o mesmo caminho. |
| 2026-12-19 | Revisar o código das aulas | (Claude) um modelo escreveu e outro revisou, e a revisão achou seis problemas, como a lista de dias que ficava aberta ao trocar de aba | Pedi a revisão e aprovei as seis correções | Quem escreve não vê os próprios erros. Um dos testes passava mesmo sem a proteção que dizia testar. |
| 2026-12-19 | Altura de toque dos dias | (Claude) apontou que 36 fica abaixo dos 44 da nossa regra | Mantive 36 | É a medida do Figma. O desvio está registrado no plano. |
| 2026-12-19 | Primeiro toque perdido com "reduzir movimento" | (Claude) chamou de defeito do app cedo demais | Nenhuma mudança no código | Na versão de release não acontece. Só aparecia na versão de desenvolvimento. |
| 2026-12-19 | Conferir tudo antes do PR | (Claude) achou que o E2E que ela escreveu não funcionaria no iPhone | Aprovei a correção | O iPhone não expõe os textos de dentro de um botão. A prova veio das evidências da CI do login. |
| 2026-12-19 | Medir o boletim sem a leitura direta do Figma | (Claude) pediu os quadros exportados em PNG e mediu posições, cores e traço das letras nos pixels | Exportei os quadros em 1x e 3x e fiquei de tirar dúvidas no próprio Figma | O plano gratuito do Figma limita as leituras. A medição do app contra os prints corrigiu as margens do campo e da lista de anos. |
| 2026-12-19 | CI do iPhone falhando nas aulas | (Claude) primeiro, um passo no E2E para fechar o alerta "Save Password?"; depois, desligar a oferta no app ou reabrir o app no teste | O primeiro não funcionou; escolhi desligar a oferta no app | O E2E não enxerga o alerta do sistema. Com a oferta desligada, a CI passou. |
| 2026-12-19 | Revisar o código do boletim | (Claude) um modelo escreveu e outro revisou: nome longo passava por baixo da seta, trimestre repetido era aceito, e um critério estava marcado sem ter sido testado | Pedi a revisão antes de seguir | Os testes automáticos passavam com os três problemas. |
| 2026-12-19 | Pequenos desvios no Figma da troca de aluno | (Claude) ajustar três pontos da tela de escolha | Pedi fidelidade: mudar só o que fosse erro humano evidente; aprovei dois | O texto de um aluno 3 px fora e o título fora do centro são descuido do desenho. O resto segue o Figma. |
| 2026-12-19 | Fonte grande no cabeçalho | (Claude) limitar "TROCAR PERFIL" e "SAIR" a 1,1× | Aceitei | Em telas de 320 de largura, o texto encostava no logo. Na fonte normal, nada muda. |
| 2026-12-19 | Revisar o código da troca de aluno | (Claude) um modelo escreveu e outro revisou: nenhum defeito no código, mas a medição usou a altura de tela errada e faltavam dois testes | Aprovei as correções | O app testado era anterior ao último ajuste. A revisão recompilou e mediu de novo a versão final. |
