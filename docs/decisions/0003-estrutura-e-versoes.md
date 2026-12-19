# ADR 0003: Estrutura do repositório e versões travadas

- **Data:** 2026-12-16
- **Status:** aceita

## Contexto
Queremos que qualquer pessoa clone o repositório e rode o app com as mesmas versões que foram testadas, e que a documentação do processo (SDD) fique separada do código.

## Decisão
- Raiz do repositório: `AGENTS.md`, `docs/`, `.github/` e README. Projeto React Native em `app/`.
- Versões travadas nas validadas: React Native 0.89.1 (CLI 21.1.2), Node 22 (`.nvmrc`), JDK 17. O Gradle wrapper e o `yarn.lock` são commitados.
- `.gitattributes` força quebra de linha LF.

## Alternativas consideradas
- **Projeto React Native na raiz:** é o layout mais comum, mas o `init` não cria projeto numa pasta já existente e aberta no editor, e misturaria docs com código.
- **Usar sempre a versão mais nova (`@latest`):** risco de pegar uma versão que ninguém testou no meio do desafio.

## Consequências
- Os comandos do projeto rodam dentro de `app/` (documentado no README e na CI).
- Sem o `.gitattributes`, clonar no Windows converteria os arquivos para CRLF e o lint (Prettier) falharia.
- O caminho do projeto precisa ser curto no Windows (limite de 260 caracteres no build C++).
