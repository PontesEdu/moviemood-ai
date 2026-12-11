# Architecture Decision Records (ADRs)

Um ADR registra **uma** decisão técnica relevante: o contexto, as opções consideradas, o que foi escolhido e as consequências. Ele serve para que, meses depois, qualquer pessoa (inclusive uma IA) entenda **por que** o projeto é como é.

## Quando escrever um ADR

Quando a decisão for **difícil de reverter** ou **afetar várias partes do projeto**: framework, banco, autenticação, provedor de IA, estratégia de testes. Escolher o nome de uma variável não precisa de ADR.

## Ciclo de vida

`Proposto` → `Aceito` (ou `Rejeitado`). Um ADR aceito **não é editado** depois. Se a decisão mudar, cria-se um ADR novo que **substitui** o antigo, e o antigo passa a ter o status `Substituído por ADR-XXXX`. O histórico de decisões fica preservado.

## Índice

| ADR | Título | Status |
|---|---|---|
| [0001](0001-registrar-decisoes-com-adrs.md) | Registrar decisões de arquitetura com ADRs | Aceito |
| [0002](0002-framework-e-arquitetura.md) | Framework e estilo de arquitetura | Aceito |
| [0003](0003-hospedagem-e-deploy.md) | Hospedagem e deploy | Aceito |
| [0004](0004-banco-de-dados-e-orm.md) | Banco de dados e ORM | Aceito |
| [0005](0005-autenticacao.md) | Autenticação | Aceito |
| [0006](0006-provedor-e-sdk-de-ia.md) | Provedor, SDK e modelos de IA | Aceito |
| [0007](0007-estrategia-de-testes.md) | Estratégia de testes | Aceito |
| [0008](0008-ui-e-design-system.md) | UI e design system | Proposto |

## Modelo

Copie [template.md](template.md) e numere em sequência.
