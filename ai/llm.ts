import { spawnSync } from 'node:child_process';

// Camada de modelo: API (ANTHROPIC_API_KEY) ou, sem chave, o Claude Code headless (claude -p).
export async function ask(prompt: string, system = ''): Promise<string> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (key) {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({
        model: process.env.QA_MODEL ?? 'claude-sonnet-5-5',
        max_tokens: 4000, system,
        messages: [{ role: 'user', content: prompt }],
      }),
    });
    const j: any = await r.json();
    if (!r.ok) throw new Error(JSON.stringify(j));
    return j.content.map((c: any) => c.text ?? '').join('');
  }
  const full = system ? `${system}\n\n${prompt}` : prompt;
  const p = spawnSync('claude', ['-p', '--model', 'sonnet', '--tools', '""'], { input: full, encoding: 'utf8', shell: true, maxBuffer: 20e6 });
  if (p.status !== 0) throw new Error(p.stderr || 'claude -p falhou');
  return p.stdout;
}

export function stripFence(s: string): string {
  const m = s.match(/```(?:\w+)?\n([\s\S]*?)```/);
  return (m ? m[1] : s).trim() + '\n';
}
