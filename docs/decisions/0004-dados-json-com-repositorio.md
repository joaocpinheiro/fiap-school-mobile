# ADR 0004: JSON local atrás de um repositório

- **Data:** 2026-12-18
- **Status:** aceita

## Contexto
O enunciado fornece um JSON e aceita, como extra, Firebase ou API própria. Quem avaliar precisa clonar e rodar sem dificuldade.

## Decisão
O JSON vai dentro do app, lido só por um **repositório assíncrono** que valida o formato. As telas falam com o repositório, nunca com o arquivo. O Firebase pode entrar depois como segunda fonte (spec 007), sem virar o padrão.

## Alternativas consideradas
- **Firebase desde o início:** exige projeto, chaves e configuração, e ocuparia boa parte do prazo.
- **API própria:** exige hospedar um servidor. Se ele cair na avaliação, o app não abre.
- **Zod para validar:** boa biblioteca, mas o formato é pequeno e fixo. Uma função própria basta.

## Consequências
- Roda logo após o clone, sem internet e sem chaves.
- Trocar a fonte de dados muda um arquivo, não as telas. O contrato já nasceu pronto para isso: é assíncrono, o id é texto e há `signOut`.
- Com Firebase, o que muda além do repositório é o login: o enunciado aceita e-mail no lugar do CPF. Decidir na spec 007.
- **As senhas do JSON ficam dentro do app.** Só é aceitável porque são dados fictícios do desafio. Em produção, quem confere a senha é o servidor. A senha nunca sai do repositório para as telas.
