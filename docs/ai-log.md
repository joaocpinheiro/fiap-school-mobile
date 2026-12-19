# Registro de uso de IA

Ferramenta principal: Claude Code. Regras seguidas: [`AGENTS.md`](../AGENTS.md).
Formato: o que pedi → o que a IA sugeriu → o que eu decidi e por quê.

| Data | Pedido | Sugestão da IA | Minha decisão | Por quê |
|---|---|---|---|---|
| 2026-12-16 | Como rodar o app no iPhone sem ter Mac | (Gemini) usar o EAS Build da Expo, mantendo o projeto CLI | Não adotei | Conferi na documentação da Expo: o EAS funciona com projeto CLI, mas instalar no iPhone exige a conta paga da Apple, o que a sugestão omitia. Optei pela validação via CI (ADR 0002). |
| 2026-12-16 | Validar o ambiente com um projeto de teste | (Claude) criar o projeto numa pasta temporária | Mudei para um caminho curto | O build quebrou com "Filename longer than 260 characters": o caminho da pasta aparece duas vezes nos arquivos do build C++. |
| 2026-12-16 | Preparar o repositório para quem for clonar | (Claude) adicionar `.gitattributes` com LF | Aceitei | O Git no Windows converte para CRLF ao clonar, e o lint (Prettier) passaria a falhar no teste do clone limpo. |
| 2026-12-18 | Escolher o gerenciador de pacotes | (Claude) npm, porque o kit já estava validado com ele | Escolhi Yarn | É o padrão da equipe da FIAP (ADR 0005). |
| 2026-12-18 | Escolher a fonte de dados | (Claude) JSON local atrás de um repositório | Aceitei, com o Firebase como fase opcional | Adianta o obrigatório e deixa a troca de fonte preparada (ADR 0004). |
| 2026-12-18 | Escolher o estado global | (Claude) Context + useReducer | Pedi ajuda para comparar com Zustand; ficou Context | São dois dados que mudam pouco (ADR 0006). |
| 2026-12-18 | Criar o projeto com Yarn | (Claude) rodou o `init` com `--pm yarn` | Erro da IA, corrigido por ela | O comando configurou o Yarn 3 na pasta do usuário, fora do projeto. Foi detectado pelas datas dos arquivos e desfeito. |
| 2026-12-18 | Testes com o Reanimated | (Claude) usar o resolver e depois o mock do worklets | Não funcionaram; ficou o resolver do Reanimated | A resposta estava no código da própria biblioteca, não na primeira suposição. |
| 2026-12-18 | Idioma do código | (Claude) manter em português, como o JSON | Mudei para inglês | É o padrão de desenvolvimento. A tradução fica num lugar só, o repositório. |
| 2026-12-18 | Provar navegação e animação cedo | (Claude) criar telas provisórias | Pedi para remover | Código descartável não deve entrar no histórico. |
| 2026-12-18 | Primeiro commit | (Claude) um commit só, com mais de 100 arquivos | Pedi commits pequenos | O histórico foi refeito em partes antes de ser publicado. |
| 2026-12-18 | Cores do tema | (Claude) estimou três tons pela imagem | Conferidos no Figma | O texto desativado era outro cinza (`#777777`), e o rosa só existe dentro do logo. |
| 2026-12-18 | Logo mais escuro num print do login | (Claude) suspeitou primeiro de defeito na animação | Nenhuma mudança no código | A medição mostrou que era o foco de teclado físico do Android, causado pelo teste. Medir antes evitou uma correção inútil. |
| 2026-12-18 | Revisão do diff do login | (Claude) apontou que a CI sem assinatura poderia impedir o Keychain no iOS | Ajuste na CI, a confirmar na execução do PR | O app entraria, mas perderia a sessão ao reabrir (CA-06). |
| 2026-12-18 | Espaçamentos do login | (Claude) aproximou alguns valores do Figma, e o desvio acumulado chegou a 14 px | Pedi fidelidade total ao design | Passei a exigir medição do app contra o Figma em cada tela. |
| 2026-12-18 | Conferir se o projeto segue a ideia de harness | (Claude) apontou regras que só existiam no texto | Pedi para virarem checagem | O ESLint passou a barrar import entre features e cor fora do tema; a medição do Figma virou script no repositório. |
| 2026-12-18 | Economizar contexto entre as specs | Ideia minha: uma conversa por spec | (Claude) criou o `docs/roadmap.md` como ponto de retomada | O que importa fica no repositório, e não na memória da conversa. |
