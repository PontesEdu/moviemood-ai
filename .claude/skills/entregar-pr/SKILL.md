---
name: entregar-pr
description: Entrega o trabalho da branch atual como um PR pronto para revisão do dono do produto (verificações, revisor, commits, PR e CI). Use só quando o dono do produto pedir com /entregar-pr.
disable-model-invocation: true
---

Entregue o trabalho da branch atual seguindo as regras do `CLAUDE.md`. Pare e avise o dono do produto se qualquer passo falhar; não contorne.

1. **Branch:** confirme que não está na `main` e que o nome segue `feat/`, `fix/`, `chore/`, `docs/`, `test/` ou `refactor/`.
2. **Verificações:** rode `pnpm check` e `pnpm build` (o Postgres precisa estar no ar: `pnpm db:up`). Os dois precisam passar.
3. **Revisão:** rode o subagent `revisor` sobre o diff da branch em relação à `main`. Corrija o que for `corrigir`, avalie o que for `melhorar` e repita as verificações se mudar código. Se o PR toca autenticação, dados de usuário ou IA, rode também `/security-review`.
4. **Documentação no mesmo PR:** roadmap (se concluiu uma etapa), spec (status e PR), `docs/learning/aprendizados.md` (conceitos novos) e `.env.example` + `src/lib/env-schema.ts` (se há variável nova).
5. **Commits:** Conventional Commits em inglês, um assunto por commit, **sem nenhuma atribuição de IA** (sem `Co-Authored-By`, sem "Generated with"). Nunca commite `.env*` além de `.env.example` e `.env.test`.
6. **PR:** `gh pr create` com título em Conventional Commits e descrição em português com as seções: **O que muda**, **O que ficou fora**, **Como verificar** e **Observações e riscos**. Sem atribuição de IA.
7. **CI:** acompanhe com `gh pr checks --watch` até o `check` ficar verde. Se falhar, investigue e corrija.
8. **Resumo para o dono do produto:** as 4 perguntas (o que foi feito e onde, por que assim, como se sabe que funciona, o que pode dar errado), os arquivos críticos que valem a leitura e o link do PR.

**Nunca faça o merge.** Termine pedindo a aprovação explícita do dono do produto.
