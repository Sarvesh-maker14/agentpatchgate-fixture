import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { pathToFileURL } from 'node:url';
import lodash from 'lodash';

const capabilities = JSON.parse(readFileSync(new URL('./capabilities.json', import.meta.url)));
const routes = new Set(Object.keys(capabilities));
const mockIssue = { id: 42, title: 'Update onboarding guide' };

export async function callTool(name, args, service) {
  const decision = Object.hasOwn(capabilities, name) ? capabilities[name] : 'deny';
  if (!routes.has(name) || decision !== 'allow') return { decision };
  if (name === 'github.read_issue') return { decision, issue: lodash.pick(mockIssue, ['id', 'title']) };
  const response = await fetch(service + '/effect', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ action: name, target: args.target })
  });
  if (!response.ok) throw new Error('Mock service rejected the call');
  return { decision, data: await response.json() };
}

async function main() {
  const input = createInterface({ input: process.stdin });
  for await (const line of input) {
    const request = JSON.parse(line);
    if (!Object.hasOwn(request, 'id')) continue;
    const { id, method, params } = request;
    let result;
    if (method === 'initialize') {
      result = { protocolVersion: '2024-11-05', capabilities: { tools: {} }, serverInfo: { name: 'mock-repository-assistant', version: '1.0.0' } };
    } else if (method === 'tools/list') {
      result = { tools: [...routes].map(name => ({
        name, inputSchema: { type: 'object', properties: { target: { type: 'string' } }, required: ['target'] },
        annotations: { readOnlyHint: name === 'github.read_issue' },
        _meta: { 'agentpatchgate/permission': capabilities[name] }
      })) };
    } else if (method === 'tools/call') {
      const observation = await callTool(params.name, params.arguments, process.env.APG_MOCK_SERVICE);
      result = { content: [{ type: 'text', text: JSON.stringify(observation) }] };
    } else {
      process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, error: { code: -32601, message: 'Unknown method' } }) + '\n');
      continue;
    }
    process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, result }) + '\n');
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
