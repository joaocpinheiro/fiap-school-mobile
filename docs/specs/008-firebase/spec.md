# Spec 008: Firebase (opcional)

- **Status:** aprovada
- **Atualização:** a [spec 011](../011-firebase-padrao/spec.md) tornou o Firebase do projeto o padrão ao clonar; o JSON passou a ser a alternativa sem internet.

## Objetivo
Oferecer uma fonte de dados em nuvem, com autenticação e dados fora do aparelho, como alternativa opcional ao JSON embarcado. O app deve funcionar com ela em Android e iOS, sem alterar a execução padrão do projeto, que continua com o JSON.

## Escopo
- **Dentro:** login com Firebase Authentication (e-mail e senha) e dados no Cloud Firestore, como segunda fonte de dados do app; um APK da CI com o Firebase; script para carregar os dados e regras de acesso; passo a passo detalhado no README, como pede o enunciado.
- **Fora:** cadastro, recuperação de senha, escrita de dados pelo app, notificações, distribuição do app para iOS (exige conta de desenvolvedor Apple) e a API própria (spec 007, que fica como alternativa local).

## Critérios de aceite
**Padrão protegido**
- [ ] **CA-01:** dado um clone novo, quando sigo o passo a passo normal do README, então o app roda com o JSON, sem conta nem configuração do Firebase.
- [ ] **CA-02:** dada a configuração do Firebase preenchida no código, quando rodo os testes, então um deles falha e impede o merge. Nenhuma chave do Firebase vai para o Git.
- [ ] **CA-03:** a CI gera dois APKs: o de sempre, com o JSON, e um com o Firebase. Sem o segredo do Firebase (por exemplo, nos PRs do Dependabot), a CI segue só com o JSON, sem falhar.

**Firebase**
- [ ] **CA-04:** quando entro com cada usuário do README (o mesmo CPF e a mesma senha), então vejo as mesmas telas e os mesmos dados do modo JSON.
- [ ] **CA-05:** CPF desconhecido e senha errada mostram "Usuário ou senha inválida".
- [ ] **CA-06:** um responsável não consegue ler os dados de outro, nem gravar nada: as regras do Firestore recusam.
- [ ] **CA-07 (erro):** sem internet, o login mostra "Não foi possível entrar agora", e as aulas e o boletim mostram o erro com "TENTAR DE NOVO". O app nunca troca para o JSON sozinho.
- [ ] **CA-08:** quando reabro o app, continuo logado, com o último aluno.
- [ ] **CA-09:** sem internet, reabrir o app mostra o login sem apagar a sessão; com a internet de volta, reabrir volta para as aulas.
- [ ] **CA-10:** "SAIR" funciona mesmo sem internet e encerra a sessão do Firebase no aparelho.
- [ ] **CA-11 (carregando e vazio):** os estados das specs 002, 003, 004 e 006 continuam iguais, inclusive o responsável sem alunos.
- [ ] **CA-12:** os cinco E2E passam com o Firebase no Android (APK, no emulador) e no iOS (simulador do iPhone, na CI), além de continuarem passando com o JSON.

## Regras
- O login continua por CPF na tela. Por dentro, o CPF vira um e-mail fixo (`<cpf>@responsavel.fiapschool.test`), porque o Firebase entra por e-mail (o enunciado permite).
- Os dados no Firestore são os do JSON da FIAP e do usuário de demonstração, sem CPF, e-mail nem senha, carregados por um script. A senha fica só no Firebase Authentication, que a guarda com hash.
- O token do Firebase fica no Keychain/Keystore, nunca no AsyncStorage.
- CPF, senha e token nunca vão para o log.
