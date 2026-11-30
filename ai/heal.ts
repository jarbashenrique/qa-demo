// (b) roda os testes, lê a falha e propõe correção (patch sugerido, NÃO aplica sozinho: guardrail)
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { ask } from './llm.ts';

const spec = process.argv[2] ?? 'tests/saucedemo.generated.spec.ts';
const run = spawnSync('npx', ['playwright', 'test', spec, '--reporter=line'], { encoding: 'utf8', shell: true });
if (run.status === 0) { console.log('tudo verde, nada a corrigir'); process.exit(0); }

const failure = (run.stdout + run.stderr).slice(-6000);
const code = readFileSync(spec, 'utf8');
const out = await ask(
  `Teste:\n\`\`\`ts\n${code}\n\`\`\`\nSaída da falha:\n${failure}\n\nDiga: (1) causa raiz, (2) se é bug do teste ou bug do produto (se for do produto, NÃO mexa no teste), (3) diff mínimo.`,
  'Você é QA sênior. Seja curto e objetivo.');
mkdirSync('results', { recursive: true });
writeFileSync('results/heal-proposta.md', out);
console.log(out);
