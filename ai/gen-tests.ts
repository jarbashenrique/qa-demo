// (a) user story -> casos de teste (md) + esqueleto Playwright (ts)
import { readFileSync, writeFileSync } from 'node:fs';
import { ask, stripFence } from './llm.ts';

const storyFile = process.argv[2] ?? 'stories/checkout.md';
const story = readFileSync(storyFile, 'utf8');

const SYSTEM = `Você é QA sênior. Gera testes Playwright + TypeScript para https://www.saucedemo.com.
Guardrails: use só seletores data-test; senha padrão do site é secret_sauce; usuários: standard_user, locked_out_user.
Nada de sleep fixo; use expects web-first. Não invente funcionalidades que a story não cita.`;

const cases = await ask(
  `User story:\n${story}\nListe 5 casos de teste (ID, objetivo, passos, resultado esperado) em tabela markdown. Só a tabela.`, SYSTEM);
writeFileSync('stories/casos.generated.md', cases);

const code = await ask(
  `Casos:\n${cases}\nEscreva UM arquivo tests/saucedemo.generated.spec.ts com um test() por caso, nomeado pelo ID. Responda só com o código em um bloco.`, SYSTEM);
writeFileSync('tests/saucedemo.generated.spec.ts', stripFence(code));
console.log('ok: stories/casos.generated.md + tests/saucedemo.generated.spec.ts');
