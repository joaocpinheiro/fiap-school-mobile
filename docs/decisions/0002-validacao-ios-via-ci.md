# ADR 0002: Validação do iOS pela CI (desenvolvimento sem Mac)

- **Data:** 2026-12-16
- **Status:** aceita

## Contexto
O app precisa funcionar no Android e no iOS. Desenvolvo no Windows e não tenho Mac. O build do iOS exige o Xcode, que só roda no macOS.

## Decisão
Desenvolver e testar no Android localmente e validar o iOS pelo GitHub Actions: a cada push, uma máquina macOS compila o app, abre no simulador do iPhone e guarda print, vídeo e `Podfile.lock` como evidência. O job falha se o app fechar sozinho depois de abrir.

## Alternativas consideradas
- **Mac emprestado:** melhor opção, mas não estava disponível.
- **Mac na nuvem (pago, por hora):** possível para depurar algo que os logs da CI não expliquem. Fica como plano B.
- **Conta paga da Apple (US$ 99/ano) com EAS Build para instalar no iPhone:** custo e prazo de aprovação da conta incompatíveis com o desafio.
- **Ferramentas não oficiais de instalação (sideload):** pedem a senha da Apple ID em ferramenta de terceiros. Descartada por segurança.

## Consequências
- O iOS é validado no simulador, não em aparelho físico (documentado no README).
- O ciclo do iOS é lento (cerca de 20 a 30 minutos por execução), então os problemas de iOS são vistos no push, não na hora.
- A CI também garante build em máquina limpa e gera o `Podfile.lock`, que o Windows não consegue gerar.
