# ADR-0001: Registrar decisões de arquitetura com ADRs

- **Status:** Aceito
- **Data:** 2026-12-10

## Contexto

O MovieMood AI é desenvolvido com o Claude Code como "time de engenharia" e o dono do produto como tech lead. Decisões técnicas tomadas em conversa se perdem. Sem registro, nem as pessoas nem a IA sabem, em sessões futuras, por que algo foi feito de um jeito.

## Decisão

Registrar cada decisão técnica relevante como um ADR em `docs/decisions/`, seguindo o [modelo](template.md). Toda decisão apresenta pelo menos duas opções, com prós e contras, antes da escolha.

## Consequências

- **Positivas:** decisões rastreáveis e justificadas; contexto disponível para a IA em sessões futuras; material de portfólio que mostra o raciocínio técnico.
- **Negativas:** custo de escrita. Para não virar burocracia, ADR só vale para decisões difíceis de reverter ou de impacto amplo.
