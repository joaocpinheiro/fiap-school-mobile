# Spec 011: Firebase como padrão

- **Status:** implementada

## Objetivo
Na spec 008, o Firebase entrou como opcional: a configuração ficava fora do Git, e quem clonava usava o JSON. Na prática, quem avalia o projeto nunca veria os dados hospedados, a menos que criasse um projeto Firebase próprio. O objetivo é que clonar e rodar já entre pelo Firebase do projeto, sem nenhum passo extra, e que o JSON continue disponível para rodar sem internet.

## Escopo
- **Dentro:** a configuração web do Firebase do projeto vai para o Git, e o app usa o Firebase por padrão. O JSON continua com um comando (`yarn firebase:config --clear`). A CI passa a testar o Firebase como padrão e o JSON como alternativa, sem depender do segredo `FIREBASE_CONFIG`. README, `AGENTS.md`, ADR e roadmap explicam a mudança.
- **Fora:** mudar o login (continua por CPF), mudar os dados ou as regras do Firestore, trocar sozinho para o JSON quando o Firebase falha, e a chave de administrador (continua fora do repositório).

## Critérios de aceite
- [x] **CA-01:** dado um clone novo, sem configurar nada, quando o app roda, então o login e os dados vêm do Firebase do projeto, com os usuários da tabela do README.
- [x] **CA-02 (JSON):** depois de `yarn firebase:config --clear`, o app usa o JSON e funciona sem internet. O README explica como voltar ao Firebase.
- [x] **CA-03 (erro):** sem internet, no modo Firebase, o login e as telas mostram o erro com opção de tentar de novo, como hoje. O app nunca troca para o JSON sozinho.
- [ ] **CA-04 (CI):** a CI gera os dois APKs (Firebase, o padrão, e JSON) e roda os E2E do iPhone nos dois modos, também em PRs sem acesso ao segredo.
- [x] **CA-05 (segurança):** nenhum segredo entra no Git: só a configuração web, que é pública por natureza. As regras do Firestore seguem conferidas (`yarn check-rules`), criar conta pelo app segue desligado, e a chave web segue restrita às APIs de login e do Firestore.
- [x] **CA-06:** os cinco E2E e o do tema passam com o Firebase.

## Regras
- A configuração web do Firebase não é segredo: ela já vai dentro de todo app que usa o Firebase. Quem protege os dados são as regras do Firestore, e quem protege as contas é o Firebase Authentication.
- Um teste confere que a configuração do Git está preenchida e completa. Quem usa o JSON localmente tem o arquivo alterado e não deve enviá-lo.
- O app não troca de fonte sozinho (ADR 0010): falha do Firebase mostra erro.
