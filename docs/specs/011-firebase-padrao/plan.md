# Plano 011: Firebase como padrão

- **Status:** concluído

## Abordagem
Preencher o `firebaseConfig.ts` com a configuração web do projeto, pelo próprio `yarn firebase:config`, e enviá-lo ao Git. O resto do app não muda: o `chooseRepository` já escolhe o Firebase quando a configuração existe. O teste que barrava a configuração preenchida passa a exigir que ela esteja completa. Na CI, o build padrão passa a ser o do Firebase, e o segundo build roda `yarn firebase:config --clear` para gerar e testar o JSON.

## Decisões
| Decisão | Alternativa descartada | Por quê |
|---|---|---|
| Configuração web no Git | Continuar no segredo da CI | Quem clona entra direto; é o padrão dos projetos com Firebase, e a configuração web não é segredo |
| JSON por comando (`--clear`) | Botão na tela para escolher a fonte | Sem tela nova; quem precisa do JSON é quem desenvolve sem internet |
| CI sem depender do segredo | Manter os passos condicionais | Com a configuração no Git, PRs de forks e do Dependabot também testam o Firebase |
| ADR 0011, que substitui a parte "opcional" do ADR 0010 | Editar o ADR 0010 | O histórico da decisão fica visível |

## Riscos
- **GitHub:** a verificação de segredos do GitHub pode avisar ou bloquear o push por causa da `apiKey` do Google. Se bloquear, liberar com o OK do desenvolvedor, explicando que é a configuração web.
- **Sem internet ou Firebase fora do ar:** quem clona não entra; o README ensina o `--clear`. O plano gratuito (Spark) aguenta muito mais que uma avaliação.
- **Abuso da chave web:** está restrita às APIs de login e do Firestore, criar conta está desligado, e as regras deixam cada responsável ler só o próprio documento.
- **Prazo:** merge até as 10h, depois da 010.

## Tarefas
- [x] **T1:** `firebaseConfig.ts` preenchido, script com os comentários novos e o teste exigindo a configuração completa (CA-01, CA-05).
- [x] **T2:** CI: build padrão com o Firebase, segundo build com o JSON (Android e iPhone), sem o segredo (CA-04).
- [x] **T3:** README ("Como rodar" e "Firebase"), `AGENTS.md`, ADR 0011, nota na spec 008 e roadmap (CA-02).
- [x] **T4:** conferência: `yarn check-rules`, clone novo com os seis E2E no Android 14 pelo Firebase, `--clear` e o JSON sem internet (CA-01, CA-02, CA-03, CA-06).

## Conferência
Feita em 21/12/2026, no Android 14, na versão de release:
- **Regras:** `yarn check-rules` 7 de 7 (CA-05).
- **Padrão (Firebase):** os seis E2E (os cinco de antes e o `theme.yaml`) passaram, 6 de 6, sem configurar nada (CA-01, CA-06). Em modo avião, o login mostra "Não foi possível entrar agora": é o Firebase, e o app não troca para o JSON sozinho (CA-03).
- **JSON:** depois de `yarn firebase:config --clear`, o app entrou e mostrou as aulas em modo avião (CA-02). `git checkout` voltou a configuração do Firebase, e o Git ficou limpo.

Não conferido aqui: o iPhone e a CI sem o segredo, vistos na CI deste PR (CA-04), e um clone novo da `main` final, que fica para depois do merge.
