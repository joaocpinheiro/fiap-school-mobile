# ADR 0010: Firebase como fonte de dados opcional

- **Data:** 2026-12-20
- **Status:** aceita (complementa o ADR 0004); a parte "opcional" foi substituída pelo [ADR 0011](0011-firebase-padrao.md)

## Contexto
O enunciado aceita Firebase ou API própria como extra. Queremos oferecer uma fonte de dados em nuvem, com autenticação e dados fora do aparelho, como alternativa ao JSON embarcado. O app precisa continuar rodando logo após o clone, e o contrato do repositório (ADR 0004) já permite uma segunda fonte de dados.

## Decisão
**Firebase Authentication e Cloud Firestore, pelo SDK em JavaScript**, como fonte de dados **opcional**. O código continua com o JSON por padrão; a configuração do Firebase fica fora do Git e só a CI a usa, para gerar um segundo APK. Se o Firebase falhar, o app mostra o erro e nunca troca para o JSON sozinho.

## Alternativas consideradas
- **API própria hospedada:** exigiria pagar um servidor sempre ligado e refazer à mão o que o Firebase já traz (senha com hash, proteção contra força bruta, banco). Ela segue como alternativa local na spec 007.
- **`@react-native-firebase` (nativo):** mais completo, mas mexe no build do iOS, com conflito relatado com o React Native 0.84 ou mais novo.
- **Trocar o APK principal pelo Firebase:** o APK testado com o JSON deixaria de existir, e a avaliação passaria a depender de um serviço externo.

## Consequências
- Quem clona não precisa de conta nem de chave: nada muda.
- Os dados ficam em dois lugares: o JSON, que é a fonte, e o Firestore, carregado por um script a partir dele.
- O projeto passa a depender de um serviço do Google para o APK com Firebase, e das regras do Firestore para a segurança dos dados.
