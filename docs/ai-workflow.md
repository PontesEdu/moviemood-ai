# Como este projeto é construído com IA

O MovieMood AI é construído com o Claude Code. O dono do produto decide e revisa; o Claude implementa. Este documento mostra **o processo e as ferramentas de IA** usadas, e por que cada uma existe.

## O processo

```
PRD → ADR → spec → plano aprovado → PR pequeno com testes → revisão → CI → merge → aprendizados
```

| Etapa | Onde fica | O que garante |
|---|---|---|
| Requisitos | [docs/product/prd.md](product/prd.md) | O que construir e por quê |
| Decisões técnicas | [docs/decisions/](decisions/README.md) | Escolhas difíceis de reverter, com alternativas e trade-offs |
| Especificação | [docs/specs/](specs/README.md) | Critérios de aceite antes de codar |
| Contexto da IA | [CLAUDE.md](../CLAUDE.md) | Regras que o Claude segue em toda sessão |
| Verificação | `pnpm check` + CI | Formatação, lint, tipos e testes em todo PR |
| Consolidação | [docs/learning/aprendizados.md](learning/aprendizados.md) | O que foi aprendido em cada etapa |

## Ferramentas em uso

Cada ferramenta entrou para resolver um problema que já tinha aparecido.

| Ferramenta | Tipo | Problema que resolve | Onde |
|---|---|---|---|
| `revisor` | Subagent (só leitura) | Quem escreve o código não deve ser o único a revisar. O revisor lê sem o contexto de quem escreveu e procura complexidade desnecessária, código fora do padrão e riscos. Na estreia, achou um `server-only` faltando, uma abstração desnecessária e um bug de pré-render criado pela própria correção. Desde o fim da spec 001, também delega a análise de testes para uma cópia dele mesmo ("modo testes"), em paralelo: o que pode quebrar sem teste avisar, casos de uso esquecidos e testes que não protegem nada, em no máximo 5 achados. Entrou porque lacunas de teste do PR 4 passaram pela revisão | [.claude/agents/revisor.md](../.claude/agents/revisor.md) |
| Bloqueio do `.env.local` | Permissão | O Claude não lê nem edita o arquivo com as chaves reais. Regra que precisa valer sempre não pode depender de o modelo lembrar | [.claude/settings.json](../.claude/settings.json) |
| Bloqueio do `pnpm` dentro do `node_modules` | Hook | O terminal ficou parado na pasta de documentação do Next, o `pnpm` instalou uma segunda cópia do React lá dentro e o app quebrou. O hook olha a pasta em que o comando vai rodar (não o texto), então ler a documentação continua livre | [.claude/hooks/bloquear-pnpm-em-node-modules.mjs](../.claude/hooks/bloquear-pnpm-em-node-modules.mjs) |
| Formatação automática | Hook | Todo arquivo editado pelo Claude passa pelo Prettier na hora, sem depender de lembrar de rodar `pnpm format` | [.claude/settings.json](../.claude/settings.json) |
| `/entregar-pr` | Skill | O mesmo ritual em todo PR: verificar, commitar por assunto, abrir o PR com a descrição padrão e acompanhar o CI | [.claude/skills/entregar-pr/](../.claude/skills/entregar-pr/SKILL.md) |
| Revisão no GitHub | GitHub Action | Uma revisão independente em todo PR, visível no próprio PR, mesmo fora de uma sessão com o Claude | [.github/workflows/claude-review.yml](../.github/workflows/claude-review.yml) |
| `@claude` em comentários | GitHub Action | Tirar dúvidas ou pedir uma revisão específica direto no PR, mesmo sem uma sessão aberta. Só o dono do repositório aciona, e o Claude responde mas não faz commits | [.github/workflows/claude-mentions.yml](../.github/workflows/claude-mentions.yml) |
| `/code-review`, `/security-review`, `/simplify` | Skills nativas do Claude Code | Revisão de bugs, de segurança e de simplicidade, sem precisar criar nada | Já vêm no Claude Code |

### Como as revisões se somam

| Quando | Quem revisa | Foco |
|---|---|---|
| Antes de abrir o PR | Subagent `revisor` (e o modo testes, que ele mesmo chama) | Simplicidade, legibilidade, padrões de mercado; confiança dos testes |
| Antes de abrir PRs de autenticação, dados de usuário ou IA | `/security-review` | As 5 regras de segurança do `CLAUDE.md` |
| PR aberto | Claude no GitHub | Bugs e regras do `CLAUDE.md`, comentados no PR |
| Antes do merge | Dono do produto | Decisão final |

## Regras para não acumular ferramentas

Ferramenta de IA também é código: custa contexto, tempo e manutenção. Um conjunto inchado faz o Claude ignorar convenções ou disparar a ferramenta errada.

1. **Só entra com um problema real**, que já aconteceu ou que a próxima etapa certamente traz. Nada "porque é legal".
2. **Prefira o que já existe:** recurso nativo do Claude Code e skills oficiais antes de criar algo nosso.
3. **Escolha o tipo certo:**
   - **Hook ou permissão:** regra que precisa valer *sempre*.
   - **Skill:** um ritual repetido.
   - **Subagent:** análise que lê muitos arquivos ou precisa de olhar independente. Subagents funcionam melhor para *analisar* do que para *fazer*.
   - **MCP:** acesso a um sistema externo (navegador, banco).
   - **`CLAUDE.md`:** contexto de sempre, curto (menos de 200 linhas).
4. **Retrospectiva ao fim de cada spec:** o que ajudou fica, o que não foi usado sai.

## Próximas ferramentas (quando a necessidade chegar)

| Quando | Ferramenta | Problema que vai resolver |
|---|---|---|
| Reavaliar na retrospectiva da spec 001 | MCP do Playwright (já configurado em `.mcp.json`, versão fixada) + subagent `inspetor-ui` | Ver a tela de verdade, como um usuário. No PR 4, scripts curtos do Playwright rodados fora do projeto bastaram (status HTTP, clique no trailer, teclado, 360 px, capturas) e acharam o que precisava; decidir se o MCP ainda traz ganho |
| Fim da spec 001 | Skill `/retrospectiva` | Revisar o processo e as ferramentas: o que ajudou, o que sobrou, o que ajustar no `CLAUDE.md` |
| Spec 002 | Subagent `desafiador` | Questionar o plano antes de codar (riscos, casos esquecidos, solução mais simples), testado como experimento |
| Spec 003 (login) | `/security-review` em todo PR, e um subagent `seguranca` só se o nativo não bastar | Autenticação, sessão e IDOR |
| Spec 004 (watchlist) | MCP do Postgres (só leitura, banco local) | Investigar dados e bugs direto no banco |
| Spec 005 (IA) | Orquestração com agentes em paralelo + experimento com o Spec Kit | A primeira funcionalidade grande: pesquisa, implementação e revisão separadas |
