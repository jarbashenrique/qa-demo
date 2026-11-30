// (b') Variante com Playwright MCP: o modelo ABRE o site, le o snapshot de acessibilidade (DOM vivo)
// e diagnostica a falha com evidencia, nao por chute. Propoe, nao aplica.
// Guardrails: so ferramentas de leitura/navegacao liberadas (sem evaluate, sem upload, sem arquivo), sem editar nada.
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const spec = process.argv[2] ?? 'tests/saucedemo.generated.spec.ts';
const run = spawnSync('npx', ['playwright', 'test', spec, '--reporter=line'], { encoding: 'utf8', shell: true });
if (run.status === 0) { console.log('tudo verde, nada a corrigir'); process.exit(0); }

const failure = (run.stdout + run.stderr).slice(-5000);
const code = readFileSync(spec, 'utf8');
const prompt = `Voce e QA senior. Um teste Playwright falhou.
Use o browser (ferramentas playwright) para ABRIR o site, reproduzir os passos ate o ponto da falha
e inspecionar o DOM real (browser_snapshot). Nao adivinhe: cite o que viu no snapshot.
Responda curto: (1) causa raiz com evidencia do DOM, (2) bug do TESTE ou do PRODUTO (se produto, nao mexa no teste), (3) diff minimo.
NAO edite arquivos. Use browser_evaluate SO para LER o DOM (outerHTML, querySelector), nunca para alterar a pagina.

Teste:
\`\`\`ts
${code}
\`\`\`
Saida da falha:
${failure}`;

const allowed = ['navigate', 'snapshot', 'click', 'type', 'fill_form', 'press_key', 'wait_for', 'evaluate', 'close']
  .map(t => `mcp__playwright__browser_${t}`).join(',');
const p = spawnSync('claude', ['-p', '--model', 'sonnet', '--mcp-config', '.mcp.json', '--strict-mcp-config',
  '--tools', '""', '--allowedTools', allowed, '--max-turns', '25'],
  { input: prompt, encoding: 'utf8', shell: true, maxBuffer: 20e6 });
if (p.status !== 0) { console.error(p.stderr || 'claude -p falhou'); process.exit(1); }
mkdirSync('results', { recursive: true });
writeFileSync('results/agent-proposta.md', p.stdout);
console.log(p.stdout);
