# Plano 002: Login, sessão e navegação

- **Status:** concluído

## Abordagem
Construir de baixo para cima: dados → sessão → tela → navegação. Cada camada é testada antes da próxima.

## Decisões
| Decisão | Alternativa descartada | Por quê |
|---|---|---|
| Trocar as telas conforme a sessão | Navegar com `replace` depois do login | Sem login, a área autenticada nem existe, e o botão voltar não chega até ela |
| Estado do formulário num hook próprio | React Hook Form | Dependência a mais para dois campos |
| Contrato do repositório com id em texto e `signOut` | Seguir o formato do JSON, com id numérico | Permite trocar o JSON por uma API ou Firebase sem mexer nas telas |
| Atraso curto simulado no login | Responder na hora | O estado de carregamento do Figma nunca apareceria |
| No iOS, o campo de senha não oferece salvar a senha (`oneTimeCode`) | Deixar a oferta do sistema | O alerta "Save Password?" cobre o app logo após o login, e o E2E não o enxerga. Custo: no iPhone, a senha também não é preenchida sozinha. A sessão mantida reduz esse incômodo |
| Se o Keychain falhar ao salvar, a pessoa entra mesmo assim | Bloquear o login | Pior caso: novo login na próxima abertura. No logout, a falha aparece, para nunca fingir que saiu |
| Reduzir o espaço do logo com o teclado aberto, e fechá-lo ao enviar | Rolar a tela por código | Em telas menores, o botão cobria a senha. Rolar funcionou no Android, mas não no iPhone |
| Logo em vetor | A imagem do Figma (250×40 px) | Ficava serrilhada. O vetor foi ajustado a ela pixel a pixel |
| Senha com os pontos do sistema | Os asteriscos do Figma | Exigiria um campo falso sobre o real, pior para segurança e acessibilidade |
| Não conferir os dígitos verificadores do CPF | Validar na tela | Um CPF inexistente já cai na mensagem de erro do Figma |

## Riscos
- **iOS:** o Keychain sobrevive à desinstalação, então a primeira abertura limpa a sessão antiga.
- **Segurança:** só o id do responsável e o RM do aluno são salvos. Nada de CPF ou senha em log.

## Tarefas
- [x] **T1:** dados: JSON, validação, tradução e repositório
- [x] **T2:** máscara de CPF
- [x] **T3:** sessão: Keychain e contexto
- [x] **T4:** tela de login com os 5 estados
- [x] **T5:** cabeçalho e navegação por sessão
- [x] **T6:** animações, respeitando "reduzir movimento"
- [x] **T7:** E2E de login
- [x] **T8:** medição contra o Figma e teste com o teclado aberto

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
