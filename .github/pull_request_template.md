## Spec
- Spec: `docs/specs/NNN-nome/spec.md`
- Tarefas concluídas: T1, T2…

## O que mudou
-

## Como validei
- [ ] `yarn lint`
- [ ] `yarn typecheck`
- [ ] `yarn test` (os testes novos citam os critérios de aceite)
- [ ] Testado no emulador Android
- [ ] CI verde (Android + iOS no simulador), com as evidências no artefato `evidencias-ios`

## Revisão humana
- [ ] Revisei o diff de cada tarefa antes do commit
- O que corrigi ou recusei do que a IA propôs:

## iOS × Android
- [ ] Permissões declaradas nos dois lados (`AndroidManifest.xml` + `Info.plist`)
- [ ] Safe area, teclado e sombras conferidos

## Segurança
- [ ] Nenhum segredo no código; dado sensível só no Keychain/Keystore

## Registro
- [ ] Decisões do `plan.md` atualizadas (ADR se a decisão vale para o projeto todo)

## Prints / vídeo
