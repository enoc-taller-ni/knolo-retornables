import { mkdtemp, rm, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tmp = await mkdtemp(path.join(tmpdir(), 'knolo-retornables-'));
try {
  const config = { output: path.join(root, 'dist'), grokHome: tmp, agents: ['local-reviewer'], scopes: { files: { roots: [path.join(root, 'knowledge')] }, skills: { roots: [] }, memory: { roots: [] }, transcripts: { roots: [] } } };
  const cfg = path.join(tmp, 'box.json'); await writeFile(cfg, JSON.stringify(config));
  const r = spawnSync('npx', ['-y', '@knolo/box@0.1.2', 'build', '--config', cfg], { cwd: root, stdio: 'inherit' });
  if (r.status !== 0) throw new Error(`knolo-box exited with status ${r.status ?? 'unknown'}`);
  for (const file of ['knolo-mcp.json', 'knolo-mcp-shared.json']) {
    await unlink(path.join(root, 'dist', file)).catch(() => {});
  }
} finally {
  await rm(tmp, { recursive: true, force: true });
}
