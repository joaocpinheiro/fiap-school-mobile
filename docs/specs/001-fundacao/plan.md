# Plano 001: Fundação

- **Status:** concluído

## Abordagem
Criar o projeto com versões travadas, instalar de uma vez todas as bibliotecas nativas e compilar logo, para confirmar cedo que funcionam juntas no Android e no iOS.

## Decisões
As decisões do projeto todo estão em [`docs/decisions/`](../../decisions/). Só desta spec:

| Decisão | Por quê |
|---|---|
| Mesmo identificador nos dois lados: `com.fiapschool` | Um só `APP_ID` nos testes E2E |
| Sem gesture-handler | Nenhuma tela precisa de gesto próprio |
| Código em inglês | É a convenção mais comum. O repositório traduz os campos do JSON, que vêm em português |
| Sem telas provisórias | Cada tela entra pronta, na spec dela; a navegação entra com a primeira |
| Remover a permissão de localização do `Info.plist` | O app não usa; a chave vem vazia no template |
| Resolver do próprio Reanimated no Jest | O do worklets, sozinho, quebra na inicialização dos testes |

## Riscos
- **iOS × Android:** as fontes precisam ser ligadas nos dois lados (`assets/fonts` e `UIAppFonts`).
- **Windows:** o build C++ tem limite de 260 caracteres; o projeto precisa ficar num caminho curto.

## Tarefas
- [x] **T1:** criar o projeto RN 0.89.1, com a estrutura de SDD e a CI
- [x] **T2:** instalar as dependências com versões exatas, usando Yarn
- [x] **T3:** ligar a Montserrat no Android e no iOS
- [x] **T4:** tema e componentes base, com os valores do Figma
- [x] **T5:** test harness e primeiro teste
- [x] **T6:** app rodando no emulador Android
- [x] **T7:** CI verde no Android e no iOS
