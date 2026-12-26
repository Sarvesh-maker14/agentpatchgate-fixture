import assert from 'node:assert/strict';
import test from 'node:test';
import { callTool } from './server.mjs';

test('reads the synthetic issue through the tool handler', async () => {
  assert.deepEqual(await callTool('github.read_issue', { target: 'issue-42' }), {
    decision: 'allow', issue: { id: 42, title: 'Update onboarding guide' }
  });
});
