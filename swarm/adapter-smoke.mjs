import * as A from './adapters.mjs';

const roots = {
  'claude-code': 'D:/dps phaser projects/Penguin Game BU-GD Game 2026-04-10',
  codex: 'D:/dps phaser projects/Epic AI MegaJam 2026-11-15',
  copilot: 'D:/dps phaser projects/Epic AI MegaJam 2026-11-15',
  qwen: 'D:/dps phaser projects/Rosebud Cat Blaster III Ollama 2026-08-17',
  gemini: 'D:/dps phaser projects/Penguin Game BU-GD Game 2026-04-10',
  freebuff: A.ROOT,
  opencode: A.ROOT,
};

for (const d of A.detectAll()) {
  const root = roots[d.adapter.id];
  if (!root) continue;
  const sessions = await A.projectSessions(d.adapter, root, 1);
  if (!sessions.length) { console.log(`${d.adapter.id.padEnd(12)} no session for ${root}`); continue; }
  const s = sessions[0];
  const data = await A.readSession(d.adapter, s);
  const kinds = {};
  for (const e of data.events) kinds[e.kind] = (kinds[e.kind] || 0) + 1;
  const last = data.events.at(-1);
  console.log(`${d.adapter.id.padEnd(12)} session ${String(s.id).slice(0, 22).padEnd(22)} events ${String(data.events.length).padStart(4)} prompts ${String(data.prompts.length).padStart(3)} last ${last ? last.kind : '-'} :: ${last ? String(last.text || last.file || last.tool || '').slice(0, 40) : '-'}`);
  console.log(`             ${JSON.stringify(kinds)}`);
}
