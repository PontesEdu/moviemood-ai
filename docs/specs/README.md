# Specs

Uma spec descreve **uma funcionalidade** antes de ela ser construída: o que o usuário consegue fazer, o que fica de fora, como saberemos que está pronta (critérios de aceite) e as decisões técnicas da funcionalidade.

- O **PRD** diz o que o produto inteiro faz; a **spec** detalha uma fatia dele.
- Os **ADRs** guardam decisões que afetam o projeto todo; as decisões que só valem para uma funcionalidade ficam na spec dela.
- A spec é aprovada **antes** do plano e do código. Se a implementação revelar que algo precisa mudar, a spec é atualizada no mesmo PR.

## Ciclo

`Rascunho` → `Aprovada` → `Implementada`

## Índice

| Spec | Funcionalidade | Requisitos | Status |
|---|---|---|---|
| [001](001-descoberta-basica.md) | Descoberta básica: home, busca e detalhes | RF-01, RF-02, RF-04 | Implementada |
| [002](002-filtros-e-onde-assistir.md) | Filtros e onde assistir | RF-01 (atalhos de humor), RF-03, RF-05 | Implementada |
| [003](003-contas.md) | Contas com Google e GitHub | RF-07 | Aprovada (em implementação) |

## Modelo

Copie [template.md](template.md) e numere em sequência.
