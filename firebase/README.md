# Firebase: manutenção do projeto

**Quem avalia ou roda o app não precisa de nada daqui.** O app já vem ligado ao Firebase do projeto: é só clonar, rodar e entrar com os usuários do [README](../README.md#usuários-para-testar).

Este guia é para quem mantém o Firebase: recarregar os usuários, os dados e as regras, ou recriar tudo num projeto novo (o plano gratuito Spark basta). Decisões nas specs [008](../docs/specs/008-firebase/spec.md) e [011](../docs/specs/011-firebase-padrao/spec.md).

## Recriar o Firebase num projeto novo
1. **Criar o projeto** em [console.firebase.google.com](https://console.firebase.google.com) (o Analytics pode ficar desligado).
2. **Authentication** → Sign-in method → ative **E-mail/senha**. Em Settings → User actions, desmarque **Enable create (sign-up)**: as contas são criadas só pelo script.
3. **Firestore Database** → criar banco em **modo de produção** (tudo bloqueado até o script publicar as regras).
4. **Configurações do projeto → Seus apps → Web (`</>`)**: registre um app e copie o objeto `firebaseConfig` para um arquivo JSON **fora do repositório**, por exemplo `C:\firebase\firebase-config.json`:
   ```json
   { "apiKey": "...", "authDomain": "...", "projectId": "...", "storageBucket": "...", "messagingSenderId": "...", "appId": "..." }
   ```
5. **Configurações do projeto → Contas de serviço → Gerar nova chave privada.** Guarde o arquivo **fora do repositório** (o script recusa uma chave dentro dele). Ela é um segredo de administrador.
6. **Carregar os usuários, os dados e as regras.** O script cria as três contas da tabela do README, grava um documento por responsável (sem CPF, e-mail nem senha) e publica as regras: cada responsável lê só o próprio documento, e ninguém grava.
   ```bash
   cd firebase
   yarn install --frozen-lockfile
   # bash/macOS; no PowerShell: $env:GOOGLE_APPLICATION_CREDENTIALS = "C:\firebase\admin-key.json"
   GOOGLE_APPLICATION_CREDENTIALS=/caminho/admin-key.json yarn load
   # Prova as regras no Firebase, entrando como dois responsáveis
   # PowerShell: $env:FIREBASE_CONFIG = Get-Content C:\firebase\firebase-config.json -Raw
   FIREBASE_CONFIG="$(cat /caminho/firebase-config.json)" yarn check-rules
   ```
   Depois da carga, apague a chave no Google Cloud (IAM e administrador → Contas de serviço → `firebase-adminsdk` → Chaves). Para carregar de novo, gere outra.
7. **Ligar o app ao projeto novo e rodar** como em ["Como rodar"](../README.md#como-rodar):
   ```bash
   cd app
   yarn firebase:config /caminho/firebase-config.json
   ```
   Para o app usar o projeto novo também em quem clona, faça commit desse arquivo. Para voltar ao Firebase atual: `git checkout src/shared/data/firebaseConfig.ts`.
8. **Recomendado:** no Google Cloud (APIs e serviços → Credenciais), restrinja a chave web às APIs **Identity Toolkit**, **Token Service** e **Cloud Firestore**. A chave vai dentro do app, como em todo app com Firebase: quem protege os dados são as regras.

## Testes do script
```bash
cd firebase
yarn test
```
