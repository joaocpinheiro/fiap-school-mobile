# ADR 0009: API própria e opcional, na pasta `api/`

- **Data:** 2026-12-20
- **Status:** proposta (complementa o ADR 0004)

## Contexto
O enunciado aceita Firebase ou API própria como extra. O app precisa continuar rodando logo após o clone, e o contrato do repositório (ADR 0004) já permite uma segunda fonte de dados.

## Decisão
Um servidor Node pequeno em **`api/`, no mesmo repositório**, sem dependências para rodar e **desligado por padrão**. São dois projetos independentes, cada um com o seu `package.json`, que só conversam por HTTP. O app de release usa sempre o JSON.

## Alternativas consideradas
- **Repositório separado:** faria sentido com outra equipe ou outros apps usando a API. Aqui, seriam dois clones e dois PRs para cada mudança de contrato.
- **Yarn Workspaces, Nx ou Turborepo:** servem para compartilhar código, e aqui não há nenhum. Mudariam o `node_modules` de lugar, o que exige reconfigurar Metro, Gradle e Pods.
- **Firebase:** exige conta, chaves e bibliotecas nativas antes de rodar.
- **Servidor hospedado:** se cair ou dormir, quem avalia fica sem dados.
- **Trocar para o JSON quando a API falhar:** esconderia o problema. A pessoa acharia que está usando a API.

## Consequências
- Quem ignora a pasta `api/` não percebe diferença: mesmos comandos e mesmas telas.
- A `api/` lê os dois JSON de dentro de `app/`. O app não depende da `api/`, mas o contrário não é verdade.
- O contrato não tem tipo compartilhado. Mudou a rota, mudam a spec 007, o servidor e o app no mesmo PR.
- As senhas do JSON continuam dentro do app (ADR 0004). Numa versão de produção, o JSON sairia do pacote e a API teria HTTPS, senha com hash e limite de tentativas.
