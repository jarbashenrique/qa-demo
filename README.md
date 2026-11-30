# qa-demo — QA com IA no centro

Playwright + TypeScript contra https://www.saucedemo.com (site público de demo, sem dado de cliente). O teste é o de menos: o que está em exibição é a **camada de IA** em volta dele.

## Fluxo

1. **Story → testes** (`npm run gen`): `stories/checkout.md` (texto livre) vira `stories/casos.generated.md` (5 casos) e `tests/saucedemo.generated.spec.ts`. Primeira rodada: 5/5 verdes, sem ajuste manual.
2. **Falha → diagnóstico** (`npm run heal -- <spec>`): roda a suíte, entrega a falha ao modelo e recebe causa raiz, se é bug do teste ou do produto, e diff mínimo. Exemplo real em `demo/heal-proposta.exemplo.md` (seletor quebrado de propósito em `demo/broken.demo.spec.ts`).
3. **Rodar:** `npm test`.

## A pilha, em vocabulário de "IA além do prompt"

| Camada | Aqui |
|---|---|
| Modelo | Claude Sonnet (API com `ANTHROPIC_API_KEY`, ou `claude -p` headless sem chave) |
| Contexto | System prompt com convenções do site (seletores `data-test`, usuários) + a story + a saída da falha. Nada além do necessário |
| Ferramentas | Playwright como executor; o agente de correção lê o resultado em JSON/texto. **Playwright MCP** (`npm run agent -- <spec>`, `.mcp.json`): o modelo abre o site, lê o snapshot e o DOM vivo e diagnostica com evidência; só tools de leitura/navegação liberadas (exemplo em `demo/agent-mcp-proposta.exemplo.md`) |
| Guardrails | Só seletores `data-test`, sem `sleep`, sem inventar funcionalidade fora da story; o `heal` **propõe, não aplica** o patch; se o bug é do produto, não mexe no teste |
| Avaliação | Os próprios testes rodando verdes contra o site real são o eval do gerador |
| Humano no laço | Revisa casos e aprova o diff |

## Limites honestos
- O `heal` (sem MCP) chuta pelo conhecimento do site; o `agent` (com MCP) confere o DOM real. Limite: o snapshot de acessibilidade não mostra `data-test`, então o agente precisa de `browser_evaluate` (liberado só pra leitura, regra no prompt, não imposta tecnicamente).
- 5 cenários num site feito para ser testado é prova de fluxo, não de robustez.
- Browser: usa Edge instalado (`PW_CHANNEL=chrome` troca). Evita baixar binário do Playwright.

## Setup
`npm i && npm run gen && npm test`
