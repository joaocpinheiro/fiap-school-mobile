# ADR 0011: Firebase do projeto como fonte padrão

- **Data:** 2026-12-21
- **Status:** aceita (substitui a parte "opcional" do ADR 0010)

## Contexto
No ADR 0010, o Firebase entrou como opcional: a configuração web ficava fora do Git, e quem clonava usava o JSON. Assim, quem avalia o projeto só veria os dados hospedados se criasse um projeto Firebase próprio ou baixasse um artefato da CI. O objetivo do Firebase era justamente o app acessar dados hospedados logo ao rodar.

## Decisão
**A configuração web do Firebase do projeto vai para o Git, e o app usa o Firebase por padrão.** O JSON continua no app, com `yarn firebase:config --clear`, para rodar sem internet. Continua valendo do ADR 0010: o SDK em JavaScript, as regras do Firestore como proteção e a regra de nunca trocar para o JSON sozinho quando o Firebase falha.

## Alternativas consideradas
- **Manter o JSON como padrão:** é o mais seguro sem internet, mas o avaliador provavelmente nunca veria o Firebase.
- **Publicar o APK com o Firebase numa Release:** só resolve no Android e para quem baixa o APK, não para quem clona.
- **Mandar a configuração por e-mail:** pede um passo extra ao avaliador e não protege nada, porque a configuração web não é segredo.

## Consequências
- Quem clona entra direto pelo Firebase, com os usuários do README, e precisa de internet.
- A configuração web fica pública no GitHub, como já ficava dentro de todo APK. A segurança depende das regras do Firestore (conferidas com `yarn check-rules`), da criação de conta desligada e da chave web restrita às APIs de login e do Firestore.
- Se o projeto Firebase sair do ar ou passar da cota gratuita do dia, quem clona não entra até o dia seguinte; o JSON é o plano B documentado.
- A CI deixa de depender do segredo `FIREBASE_CONFIG`: PRs de forks e do Dependabot também testam o Firebase.
