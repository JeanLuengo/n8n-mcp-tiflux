import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const dir = new URL('tiflux/workflows/', root);
const files = readdirSync(dir).filter(x => /^0[0-5]_.*\.json$/.test(x)).sort();
assert.equal(files.length, 6);
let codeCount = 0;
for (const file of files) {
  const raw = readFileSync(new URL(file, dir), 'utf8');
  const w = JSON.parse(raw);
  assert.equal(w.active, false);
  assert.deepEqual(w.pinData, {});
  const names = new Set(w.nodes.map(n => n.name));
  assert.equal(names.size, w.nodes.length, file);
  for (const [from, outputs] of Object.entries(w.connections)) {
    assert(names.has(from), from);
    for (const route of Object.values(outputs)) {
      for (const edge of route.flat()) {
        if (edge) assert(names.has(edge.node), edge.node);
      }
    }
  }
  for (const n of w.nodes) {
    for (const cred of Object.values(n.credentials ?? {})) assert.equal(cred.id, '');
    if (n.type.endsWith('.httpRequest')) {
      assert.match(n.parameters.url, /api\.tiflux\.com/);
    }
    if (n.parameters.jsCode) {
      // Parse the node in the same async-function context as n8n. Do not execute it.
      const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
      new AsyncFunction(n.parameters.jsCode);
      codeCount++;
    }
    if (/^0[234]_/.test(file) && n.name === 'Avaliar escopo') {
      assert.doesNotMatch(n.parameters.jsCode, /description\)\.includes\(/);
    }
  }
  if (file.startsWith('00_')) {
    const trigger = w.nodes.filter(n => n.type.endsWith('.mcpTrigger'));
    assert.equal(trigger.length, 1);
    assert.equal(trigger[0].parameters.authentication, 'bearerAuth');
    const tools = w.nodes.filter(n => n.type.endsWith('.toolWorkflow'));
    assert.equal(w.nodes.length, 5);
    assert.equal(tools.length, 4);
    for (const n of tools) {
      assert.equal(n.parameters.workflowInputs.value.requested_by, 'demo.operator@example.com');
      assert.match(n.parameters.workflowId.value, /^__ID_SUBFLUXO_[A-Z]+__$/);
    }
  }
}
console.log(`Verified ${files.length} workflows and ${codeCount} Code nodes; no network calls made.`);
