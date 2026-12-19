# ADR 0004: JSON local atrás de um repositório

- **Data:** 2026-12-18
- **Status:** aceita

## Contexto
O enunciado fornece um JSON e aceita, como extra, Firebase ou API própria. O app precisa rodar logo após o clone.

## Decisão
O JSON vai dentro do app, lido só por um **repositório assíncrono** que valida o formato. As telas falam com o repositório, nunca com o arquivo. Uma API ou o Firebase podem entrar depois como segunda fonte.

## Alternativas consideradas
- **Firebase desde o início:** exige projeto, chaves e configuração antes de o app rodar.
- **API própria:** exige hospedar um servidor. Se ele cair, o app fica sem dados.
- **Zod para validar:** boa biblioteca, mas o formato é pequeno e fixo. Uma função própria basta.

## Consequências
- Roda logo após o clone, sem internet e sem chaves.
- Trocar a fonte de dados muda um arquivo, não as telas. O contrato já nasceu pronto para isso: é assíncrono, o id é texto e há `signOut`.
- Com Firebase, o que muda além do repositório é o login: o enunciado aceita e-mail no lugar do CPF.
- **As senhas do JSON ficam dentro do app.** Só é aceitável porque são dados fictícios do desafio. Em produção, quem confere a senha é o servidor. A senha nunca sai do repositório para as telas.
