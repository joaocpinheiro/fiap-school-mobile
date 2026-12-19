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
