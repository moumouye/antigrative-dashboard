import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../..', import.meta.url));

async function assertPathExists(relPath) {
  const clean = relPath.split('#')[0];
  if (clean.includes('*')) {
    const idx = clean.indexOf('*');
    const dirRel = clean.slice(0, clean.lastIndexOf('/', idx));
    const suffix = clean.slice(idx + 1);
    const entries = await readdir(join(ROOT, dirRel));
    assert.ok(entries.some(name => name.endsWith(suffix)), `Expected glob ${relPath} to match at least one file`);
    return;
  }
  const info = await stat(join(ROOT, clean));
  assert.ok(info.isFile() || info.isDirectory(), `Expected ${relPath} to exist`);
}

test('AGENTS.md Code-to-Doc Living Locks reference existing sources and docs', async () => {
  const agents = await readFile(join(ROOT, 'AGENTS.md'), 'utf8');
  const rows = [...agents.matchAll(/^\|\s*`([^`]+)`\s*\|\s*[^|]+\|\s*\[`[^`]+`\]\(([^)]+)\)\s*\|/gm)];
  assert.ok(rows.length >= 6, 'Expected at least 6 living-lock mappings in AGENTS.md');
  for (const [, sourcePath, docPath] of rows) {
    await assertPathExists(sourcePath);
    await assertPathExists(docPath);
  }
});

test('all relative markdown links in AGENTS.md and ARCHITECTURE.md resolve on disk', async () => {
  for (const entry of ['AGENTS.md', 'ARCHITECTURE.md']) {
    const text = await readFile(join(ROOT, entry), 'utf8');
    const base = dirname(entry);
    for (const [, target] of text.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
      if (/^(https?:|mailto:|#)/.test(target)) continue;
      const resolved = base === '.' ? target : join(base, target);
      await assertPathExists(resolved);
    }
  }
});

test('governance documents do not contain retired ledger path or JSONL ledger claims', async () => {
  const files = [
    'AGENTS.md',
    'ARCHITECTURE.md',
    'docs/boundaries.md',
    'docs/contracts.md',
    'docs/verification.md',
    'sidecars/panel/AGENTS.md',
  ];
  for (const rel of files) {
    const text = await readFile(join(ROOT, rel), 'utf8');
    assert.equal(text.includes('~/.gemini/antigravity/usage/'), false, `${rel} must not reference retired ~/.gemini/antigravity/usage/ path`);
    assert.equal(/\bJSONL\b/i.test(text), false, `${rel} must not describe usage ledgers as JSONL`);
  }
});
