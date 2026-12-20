# Spec 007: API própria (opcional)

- **Status:** implementada

## Objetivo
Mostrar o app lendo os dados de um servidor, com a senha conferida fora do celular, sem mudar nada para quem só quer clonar e rodar.

## Escopo
- **Dentro:** servidor em `api/`, com login por token, responsável, agenda e boletim; uma segunda fonte de dados no app; passo a passo no README.
- **Fora:** hospedagem, HTTPS, banco de dados, cadastro, recuperação de senha, limite de tentativas de login, app de release e E2E com a API.

## Contrato
Os campos vêm em português, como no JSON da FIAP: o servidor repassa os dados, e o app valida e traduz. Com exceção do login, toda rota exige `Authorization: Bearer <token>`.

| Rota | Recebe | Devolve |
|---|---|---|
| `POST /login` | `{ cpf, senha }` | 200 `{ token, responsavel }` |
| `GET /me` | - | 200 `{ responsavel }` |
| `GET /students/:rm/schedule` | - | 200 `{ agenda }` |
| `GET /students/:rm/report-cards` | - | 200 `{ boletim }` |
| `POST /logout` | - | 204 |

`responsavel` traz `id`, `primeiroNome`, `sobrenome` e `alunos` (`rm`, `primeiroNome`, `sobrenome`, `turma`, `periodo`), sem CPF, e-mail, senha, agenda nem boletim. Todo erro vem como `{ erro }`, sem detalhe técnico: **400** corpo inválido, **401** login errado ou token ausente, inválido ou vencido, **404** rota ou aluno não encontrado, **413** corpo grande demais, **500** falha inesperada.

## Critérios de aceite
**Padrão protegido**
- [x] **CA-01:** dado um clone novo, quando sigo o passo a passo normal do README, então o app roda com o JSON, sem instalar nem ligar a API.
- [x] **CA-02:** dado o endereço da API preenchido no código, quando rodo os testes, então um deles falha e impede o merge.
- [x] **CA-03:** dado o app de release, então ele usa o JSON, mesmo com o endereço da API preenchido.

**Servidor**
- [x] **CA-04:** dado só o Node instalado, quando rodo `yarn start` em `api/`, então a API responde em `http://localhost:3333`, sem instalar dependências, e só para o próprio computador.
- [x] **CA-05:** quando entro com CPF e senha certos, então recebo o token e o responsável. CPF desconhecido e senha errada devolvem o mesmo 401.
- [x] **CA-06:** sem token, com token inválido, vencido ou já encerrado, então recebo 401 em todas as rotas protegidas.
- [x] **CA-07:** quando peço a agenda ou o boletim de um aluno de outro responsável, então recebo o mesmo 404 de um aluno que não existe.

**App com a API ligada**
- [x] **CA-08:** quando entro com cada usuário do README, então vejo as mesmas telas e os mesmos dados do modo JSON.
- [x] **CA-09 (erro):** dada a API desligada ou sem resposta por 10 segundos, então o login mostra "Não foi possível entrar agora", e as aulas e o boletim mostram o erro com "TENTAR DE NOVO". O app nunca troca para o JSON sozinho.
- [x] **CA-10:** quando reabro o app com o token válido, então continuo logado, com o último aluno. Token recusado leva ao login.
- [x] **CA-11:** dada a API fora do alcance, quando reabro o app, então vejo o login, e a sessão salva não é apagada: com a API alcançável de novo, sem ter sido reiniciada, reabrir o app volta para as aulas.
- [x] **CA-12:** quando toco em "SAIR", então o token é apagado do celular mesmo com a API desligada.
- [x] **CA-13 (carregando e vazio):** os estados das specs 002, 003 e 004 continuam iguais.

## Regras
- O token vale 12 horas e fica na memória do servidor. Reiniciar o servidor encerra todas as sessões, e é preciso sair e entrar de novo.
- Com a API sem responder, a abertura do app espera o tempo limite (10 segundos) antes de mostrar o login.
- Os dados são o JSON da FIAP e o do usuário de demonstração, lidos dos arquivos do app: não existe segunda cópia.
- CPF, senha e token nunca vão para o log, no servidor nem no app.
