# ADR 0002: Validação do iOS pela CI

- **Data:** 2026-12-16
- **Status:** aceita

## Contexto
O app precisa funcionar no Android e no iOS. O build do iOS exige o Xcode, que só roda no macOS, e o desenvolvimento é feito no Windows.

## Decisão
Testar no Android localmente e validar o iOS pelo GitHub Actions: a cada push na `main` ou num PR, uma máquina macOS compila o app, abre no simulador do iPhone, roda os testes E2E e guarda print, vídeo e `Podfile.lock` como evidência. O job falha se o app fechar sozinho depois de abrir.

## Alternativas consideradas
- **Build num Mac local:** ciclo mais rápido, mas não há um disponível neste ambiente.
- **Mac na nuvem, por hora:** útil para investigar algo que os logs da CI não expliquem, com custo extra.
- **EAS Build com instalação em aparelho:** exige a conta paga da Apple e a aprovação dela.
- **Ferramentas não oficiais de instalação (sideload):** pedem a senha da Apple ID em ferramenta de terceiros. Descartadas por segurança.

## Consequências
- O iOS é validado no simulador, não em aparelho físico (documentado no README).
- O ciclo do iOS é lento (cerca de 20 a 30 minutos por execução), então os problemas de iOS aparecem no push, não na hora.
- A CI também garante build em máquina limpa e gera o `Podfile.lock`, que só pode ser gerado no macOS.
