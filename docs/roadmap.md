# Plano geral

O app é construído em specs, uma por funcionalidade. Cada uma tem dois arquivos: `spec.md`, com o que fazer e os critérios de aceite, e `plan.md`, com a solução, as decisões e as tarefas. O fluxo de trabalho está no [`AGENTS.md`](../AGENTS.md).

| Spec | Entrega | Status |
|---|---|---|
| [000](specs/000-visao-geral/spec.md) | Escopo e suposições | aprovada |
| [001](specs/001-fundacao/spec.md) | Fundação: projeto, tema, testes e CI | implementada |
| [002](specs/002-login/spec.md) | Login, sessão, navegação e cabeçalho | implementada |
| [003](specs/003-aulas/spec.md) | Aulas: rodapé, escolha do dia, lista e dia sem aulas | implementada |
| [004](specs/004-boletim/spec.md) | Boletim: anos, trimestres, notas e faltas | implementada |
| [005](specs/005-troca-de-aluno/spec.md) | Troca de aluno: escolha após o login e pelo cabeçalho | implementada |
| [006](specs/006-acabamento/spec.md) | Acabamento: splash, ícone, responsável sem alunos, erro inesperado e acessibilidade | implementada |
| 007 | API própria e local, alternativa ao Firebase (spec 007 e ADR 0009) | não entrou na `main`: ficou no [PR nº 14](https://github.com/joaocpinheiro/fiap-school-mobile/pull/14), e o Firebase foi o escolhido |
| [008](specs/008-firebase/spec.md) | Firebase como fonte de dados opcional, com o JSON como padrão (a 011 o tornou padrão) | implementada |
| [009](specs/009-puxar-para-atualizar/spec.md) | Puxar para atualizar nas aulas e no boletim | implementada |
| [010](specs/010-modo-claro/spec.md) | Modo claro (proposta de design), com o botão do tema no cabeçalho | implementada |
| [011](specs/011-firebase-padrao/spec.md) | Firebase do projeto como padrão ao clonar, com o JSON para rodar sem internet | implementada |
