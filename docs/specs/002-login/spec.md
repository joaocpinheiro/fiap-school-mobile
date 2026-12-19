# Spec 002: Login, sessão e navegação

- **Status:** implementada no Android; iOS a validar na CI do PR
- **Data:** 2026-12-18

## Objetivo
Permitir que só o responsável veja os dados dos seus alunos, sem precisar entrar de novo a cada abertura do app.

## Escopo
- **Dentro:** tela de login com os 5 estados do Figma, sessão salva, logout, cabeçalho da área autenticada.
- **Fora:** recuperação de senha, cadastro e links extras (o enunciado dispensa), biometria, aulas (spec 003), "TROCAR PERFIL" (spec 005).

## Histórias de usuário
- Como responsável, quero entrar com CPF e senha para ver as informações do meu aluno.
- Como responsável, quero continuar logado para não digitar tudo toda vez.
- Como responsável, quero sair da conta para proteger os dados num aparelho compartilhado.

## Critérios de aceite
- [x] **CA-01:** quando digito o CPF, então ele aparece com a máscara `XXX.XXX.XXX-XX` e aceita no máximo 11 números.
- [x] **CA-02:** dado que o CPF está incompleto ou a senha está vazia, então o botão "FAZER LOGIN" fica desativado.
- [x] **CA-03:** dados CPF e senha corretos, quando faço login, então vejo a área autenticada com o cabeçalho.
- [x] **CA-04 (erro):** dados CPF ou senha errados, quando faço login, então vejo "Usuário ou senha inválida. Pode tentar novamente?", e os campos continuam preenchidos.
- [x] **CA-05 (carregando):** enquanto o login acontece, o botão mostra um indicador e não aceita outro toque.
- [x] **CA-06:** dado que já entrei, quando fecho e reabro o app, então vou direto para a área autenticada.
- [x] **CA-07:** quando toco em "SAIR", então a sessão é apagada e volto ao login.
- [x] **CA-08 (erro):** dada uma sessão corrompida ou de um responsável que não existe mais, quando abro o app, então vejo o login, sem travar.
- [x] **CA-09:** com o teclado aberto, os campos e o botão continuam visíveis.
- [x] **CA-10:** o cabeçalho mostra o primeiro nome do responsável e o primeiro nome, a turma, o RM e o período do aluno.

## Regras e validações
- O CPF é comparado só pelos números, sem a máscara.
- A mensagem de erro **não diz** se o problema foi o CPF ou a senha.
- A senha nunca é salva nem sai do repositório.
- Falha inesperada (não é credencial errada) mostra outra mensagem e permite tentar de novo.

## Telas e fluxo
- Abrir o app → restaurar a sessão → `SignIn` ou `Schedule`.
- Figma: página "Login" (5 quadros) e componente "Ações" com "SAIR" (página "Aulas").
