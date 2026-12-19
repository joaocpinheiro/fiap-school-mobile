# Plano geral e andamento

Ponto de partida de toda conversa nova com a IA: diz **onde paramos** e **qual é o próximo passo**. Atualizado ao fim de cada spec.

## Onde estamos
- **Última atualização:** 2026-12-18
- **Concluída:** spec 001 (fundação)
- **Em revisão:** spec 002 (login), aguardando CI do iOS e OK para o merge
- **Próximo passo:** spec 003 (aulas), começando pela spec e pelo plano

## Specs
| Spec | Entrega | Prioridade | Status |
|---|---|---|---|
| [000](specs/000-visao-geral/spec.md) | Escopo e suposições | — | aprovada |
| [001](specs/001-fundacao/spec.md) | Fundação: projeto, tema, testes e CI | Obrigatório | concluída |
| [002](specs/002-login/spec.md) | Login, sessão, navegação e cabeçalho | Obrigatório | em revisão |
| 003 | Aulas: rodapé, escolha do dia, lista e dia sem aulas | Obrigatório | a fazer |
| 004 | Boletim: anos, trimestres, notas e faltas | Obrigatório | a fazer |
| 005 | Troca de aluno | Obrigatório | a fazer |
| 006 | Acabamento: splash, ícone, erros, acessibilidade, README | Importante | a fazer |
| 007 | Firebase como segunda fonte de dados | Diferencial | só se 001–006 estiverem prontas até 20/12 ao meio-dia |

**Prazo:** entrega em 21/12/2026. Sábado, 002 a 004; domingo, 005 e 006; segunda, clone limpo, README final e envio.

## Para a próxima spec (003)
- Figma: página "Aulas", com os quadros "Sem aulas", "Dropdown com dias" e "Lista de aulas".
- O cabeçalho já existe (`AppHeader`). Falta o rodapé com AGENDA e BOLETIM.
- A leitura da agenda ainda não está em `parseGuardians`: só os dados básicos do aluno.
- Datas do JSON: montar por partes, nunca `new Date(texto)`.
- Dia inicial: hoje, se existir na agenda; senão, o primeiro dia com aulas.

## Pendências
- [ ] Confirmar com a FIAP: iOS validado no simulador pela CI (ADR 0002).
- [ ] Confirmar com a FIAP: tela de troca de aluno sem cabeçalho, como no Figma (spec 005).
- [ ] Spec 006: fundo branco do Android antes de o app carregar.

## Como conduzir cada spec
Uma spec por conversa. Ao terminar, tudo o que importa está no repositório, então a conversa é encerrada e a próxima começa limpa, gastando menos contexto.

1. **Spec:** o quê, por quê e critérios de aceite.
2. **Plano:** como, alternativas e riscos. **Espera a aprovação.**
3. **Implementação:** tarefas pequenas, cada uma com testes e commit próprio.
4. **Validação:** lint, tipos, testes, E2E, emulador e medição contra o Figma.
5. **Revisão:** o desenvolvedor lê o diff e confere os critérios de aceite. **Espera o OK para o PR.**
6. **Liberação:** CI verde no Android e no iOS. **Espera o OK para o merge.**
7. **Encerramento:** atualizar este arquivo e o `ai-log.md`, e abrir outra conversa.

O prompt para abrir a próxima conversa está em [`prompts-sdd.md`](prompts-sdd.md), item 0.
