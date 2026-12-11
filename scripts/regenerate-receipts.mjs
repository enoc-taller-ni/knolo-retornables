import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { spawn, spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pins = JSON.parse(await readFile(path.join(root, 'dist', 'pins.json'), 'utf8')).scopes.files;
const temp = await mkdtemp(path.join(os.tmpdir(), 'knolo-retornables-receipts-'));
const results = await mkdtemp(path.join(os.tmpdir(), 'knolo-retornables-verified-'));
const configPath = path.join(temp, 'mcp.json');
const auditDir = path.join(temp, 'audit');
const config = {
  agentId: 'local-reviewer',
  sessionId: 'offline-demo',
  auditDir,
  mounts: [{
    id: 'returnables',
    path: path.join(root, 'dist', 'files.v5'),
    sha256: pins.sha256,
    stateRoot: pins.stateRoot,
    policyPath: path.join(root, 'dist', 'policy.json'),
    agents: ['local-reviewer'],
    principal: 'box:reader',
  }],
};

function request(proc, method, params, state) {
  const id = ++state.nextId;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`timeout: ${method}`)), 30000);
    state.pending.set(id, { resolve, reject, timer });
    proc.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`);
  });
}

let server;
try {
  await writeFile(configPath, JSON.stringify(config));
  server = spawn('npx', ['-y', '@knolo/mcp@0.2.4', '--config', configPath], { stdio: ['pipe', 'pipe', 'inherit'] });
  const state = { nextId: 0, pending: new Map(), buffer: '' };
  server.stdout.on('data', (data) => {
    state.buffer += data;
    let end;
    while ((end = state.buffer.indexOf('\n')) >= 0) {
      const line = state.buffer.slice(0, end); state.buffer = state.buffer.slice(end + 1);
      if (!line.trim()) continue;
      try {
        const message = JSON.parse(line);
        const pending = state.pending.get(message.id);
        if (!pending) continue;
        clearTimeout(pending.timer); state.pending.delete(message.id); pending.resolve(message);
      } catch {}
    }
  });
  await request(server, 'initialize', { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'offline-review', version: '1.0' } }, state);
  server.stdin.write('{"jsonrpc":"2.0","method":"notifications/initialized","params":{}}\n');
  const queries = [
    ['valid-return', 'retorno válido depósito C$60'],
    ['over-return', 'retorno excedente pendiente revisión'],
  ];
  for (const [name, query] of queries) {
    const response = await request(server, 'tools/call', { name: 'knolo_search', arguments: { query, limit: 10 } }, state);
    const structured = response.result?.structuredContent;
    const receiptId = structured?.receipts?.[0]?.receiptId;
    if (!receiptId) throw new Error(`no receipt for ${name}`);
    const bundle = path.join(results, `${name}.bundle.json`);
    const exported = spawnSync('npx', ['-y', '@knolo/cli@6.2.11', 'receipt', 'export', receiptId, '--config', configPath, '--out', bundle], { cwd: root, stdio: 'inherit' });
    if (exported.status !== 0) throw new Error(`receipt export failed for ${name}`);
    const cited = spawnSync('npx', ['-y', '@knolo/cli@6.2.11', 'receipt', 'cite', bundle, '--pack', path.join('dist', 'files.v5'), '--out', path.join(results, `${name}.cite.json`)], { cwd: root, stdio: 'inherit' });
    if (cited.status !== 0) throw new Error(`receipt cite failed for ${name}`);
  }
  console.log(`Regenerated receipts: ${results}`);
} catch (error) {
  await rm(results, { recursive: true, force: true });
  throw error;
} finally {
  if (server) {
    server.stdin.end();
    server.kill('SIGTERM');
  }
  await rm(temp, { recursive: true, force: true });
}
