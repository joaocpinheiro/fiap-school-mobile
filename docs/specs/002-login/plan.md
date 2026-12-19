# Plano: Spec 002 Login, sessão e navegação

- **Status:** aprovado em 2026-12-18

## Abordagem
Construir de baixo para cima: dados → sessão → tela → navegação. Cada camada é testada sozinha antes da próxima.

## Arquivos afetados
| Arquivo (em `app/src/`) | Mudança |
|---|---|
| `shared/data/` | JSON da FIAP sem alterações, validação e tradução dos campos, repositório |
| `shared/utils/cpf.ts` | Máscara e limpeza do CPF |
| `shared/session/` | Armazenamento no Keychain e contexto da sessão |
| `features/auth/` | Tela de login |
| `shared/ui/AppHeader.tsx` | Cabeçalho da área autenticada |
| `features/schedule/` | Tela que recebe o cabeçalho; as aulas entram na spec 003 |
| `app/navigation/` | Pilha que escolhe login ou área autenticada |

## Alternativas consideradas
| Opção | Prós | Contras | Escolhida? |
|---|---|---|---|
| Trocar as telas conforme a sessão | A área autenticada nem existe sem login; o botão voltar não reabre nada | Um estado a mais, enquanto a sessão é restaurada | **Sim** (é a forma recomendada pelo React Navigation) |
| Navegar com `replace` depois do login | Mais direto | Fácil esquecer um caminho e deixar uma tela protegida acessível | Não |
| React Hook Form | Ótimo em formulários grandes | Dependência a mais para dois campos | Não |

## Riscos e cuidados
- **iOS × Android:** o teclado se comporta diferente em cada um; testar com ele aberto. No iOS, o Keychain sobrevive à desinstalação, então a primeira abertura limpa a sessão antiga.
- **Segurança:** só o id do responsável e o RM do aluno são salvos. Nada de CPF ou senha em log.
- **Performance:** animações com Reanimated, fora da thread de JavaScript.

## Como vamos validar
- Testes de unidade: máscara, leitura do JSON, repositório e armazenamento
- Testes de tela: CA-01 a CA-08 e CA-10
- E2E com Maestro: entrar, reabrir o app e sair
- Emulador Android, lado a lado com o Figma e com o teclado aberto (CA-09)

## Log de decisões
| Data | Decisão | Por quê |
|---|---|---|
| 2026-12-18 | Cabeçalho antecipado da spec 003 | O login precisa levar a uma tela real, e não a uma provisória |
| 2026-12-18 | Atraso curto simulado no repositório | O JSON responde na hora, e o estado de carregamento do Figma nunca apareceria |
| 2026-12-18 | Fechar o teclado ao enviar | Com ele aberto, a mensagem de erro ficava atrás do botão |
| 2026-12-18 | Rolar a tela quando o teclado abre | Em telas menores, o botão subia e cobria o campo de senha |
| 2026-12-18 | Se o Keychain falhar ao salvar, a pessoa entra mesmo assim | Pior caso: novo login na próxima abertura. Já no logout, a falha aparece, para nunca fingir que saiu |
| 2026-12-18 | Assinatura local no build do simulador | Sem assinatura, o Keychain do iOS pode recusar a gravação |
| 2026-12-18 | Logo em vetor, no lugar da imagem do Figma | A imagem de 250×40 px ficava serrilhada. O vetor foi ajustado a ela pixel a pixel |
| 2026-12-18 | Tokens de espaço com o próprio valor do Figma (`16`, `40`, `64`) | Permite conferir layout e código lado a lado |
| 2026-12-18 | Id do responsável em texto e `signOut` no contrato do repositório | Deixa a fonte de dados pronta para o Firebase, sem mexer nas telas |
| 2026-12-18 | Senha com os pontos do sistema, e não os asteriscos do Figma | Trocar exigiria um campo falso sobre o real, pior para segurança e acessibilidade |
| 2026-12-18 | Não conferir os dígitos verificadores do CPF na tela | Um CPF inexistente já cai na mensagem de erro do Figma |

## Surpresas e descobertas
- O logo do Figma é uma imagem de 250×40 px, usada a 306×49 no login.
- Um teste mostrou que o logo não era lido pelo leitor de tela: no React Native, `Image` precisa de `accessible`.
- No E2E, `eraseText` não limpa um campo centralizado: o toque põe o cursor no meio do texto. O roteiro reabre o app limpo.
- O logo parecia escurecer depois do erro. Era o destaque de foco do Android para teclado físico, causado pelo próprio teste; com toque não acontece.

## Conferência com o Figma
Medido no emulador com a mesma tela do Figma (414×736), descontando a safe area. Posição do topo de cada elemento, em px:

| Elemento | Figma | App |
|---|---|---|
| Logo (306×49) | 100 | 100 |
| Rótulo "CPF" | 234 | 234 |
| Texto do CPF | 286 | 286,4 |
| Linha do CPF | 324 | 324 |
| Rótulo "SENHA" | 370 | 370 |
| Linha da senha | 460 | 460 |
| Mensagem de erro | 497 | 496,7 |
| Logo do cabeçalho (100×16) | 16 | 16 |
| "Olá, GUSTAVO" | 69 | 69,4 |
| Nome do aluno | 134 | 133,4 |
| Turma, RM e período | 161 | 160,7 |
| "AGENDA" | 246 | 246 |

Diferenças conhecidas:
- A senha aparece com pontos, o símbolo do sistema, e não com asteriscos.
- "Olá" e "AGENDA" ficam centralizados; no Figma estão de 1 a 2 px à direita do centro.
- O botão cresce para baixo, para cobrir a área da barra do sistema.
