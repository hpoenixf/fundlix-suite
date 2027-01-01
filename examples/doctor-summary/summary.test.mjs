import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {test} from 'node:test';
import {fileURLToPath} from 'node:url';

const script = fileURLToPath(new URL('./summary.mjs', import.meta.url));
const run = input => spawnSync(process.execPath, [script], {input, encoding: 'utf8'});
const check = (ok, modules, details = {}) =>
  run(JSON.stringify({ok, modules, recovery: [], ...details}));

test('summarizes a healthy required Skill and an absent optional Skill', () => {
  const result = check(true, [
    {id: 'history', required: true, status: 'installed'},
    {id: 'workflow', required: false, status: 'not-installed'},
  ]);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, [
    'Skill check passed',
    '- history (required): installed',
    '- workflow (optional): not-installed',
    '',
  ].join('\n'));
});

test('keeps the failed verdict, every module state, and each reason', () => {
  const result = check(false, [
    {id: 'history', required: true, status: 'missing', reason: 'Required by this check'},
    {id: 'spec-flow', required: true, status: 'modified', reason: 'Local changes'},
    {id: 'workflow', required: true, status: 'conflict', reason: 'Another installation'},
    {id: 'ops', required: false, status: 'not-installed'},
  ]);
  assert.equal(result.status, 1);
  assert.match(result.stdout, /^Skill check failed\n/);
  assert.match(result.stdout, /history \(required\): missing — Required by this check/);
  assert.match(result.stdout, /spec-flow \(required\): modified — Local changes/);
  assert.match(result.stdout, /workflow \(required\): conflict — Another installation/);
  assert.match(result.stdout, /ops \(optional\): not-installed/);
});

test('reports an overall doctor error even without module rows', () => {
  const result = check(false, [], {error: 'Bad receipt', recovery: [{}]});
  assert.equal(result.status, 1);
  assert.match(result.stdout, /Doctor error: Bad receipt/);
  assert.match(result.stdout, /Recovery directories to inspect: 1/);
});

test('rejects malformed JSON and report shapes', () => {
  for (const input of ['{', '{}', JSON.stringify({ok: true, modules: [null], recovery: []})]) {
    const result = run(input);
    assert.equal(result.status, 2);
    assert.match(result.stderr, /^Invalid doctor report:/);
    assert.equal(result.stdout, '');
  }
});
