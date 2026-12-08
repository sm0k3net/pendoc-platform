import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const project = 'c0ffee00-1111-4111-8111-111111111111';
for (const comments of [false, true]) {
  test('stdio client with comments ' + (comments ? 'enabled' : 'disabled'), async t => {
    const requests = [];
    const api = createServer(async (req, res) => {
      let body = '';
      for await (const chunk of req) body += chunk;
      requests.push({ url: req.url, token: req.headers['x-api-token'], method: req.method, body });
      res.writeHead(req.url.includes('collection=reports') ? 404 : 200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ items: [{ id: project }], next_offset: 25 }));
    });
    api.listen(0, '127.0.0.1');
    await once(api, 'listening');
    t.after(() => new Promise(resolve => api.close(resolve)));
    const client = new Client({ name: 'test-client', version: '1' });
    await client.connect(new StdioClientTransport({ command: process.execPath,
      args: [fileURLToPath(new URL('./server.mjs', import.meta.url))],
      env: { PENDOC_API_URL: 'http://127.0.0.1:' + api.address().port + '/functions/v1/api',
        PENDOC_API_TOKEN: 'test-token', PENDOC_ALLOW_COMMENTS: String(comments) } }));
    t.after(() => client.close());
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map(tool => tool.name).sort(), [...(comments ? ['add_finding_comment'] : []), 'list_findings', 'list_projects', 'list_reports']);
    const result = await client.callTool({ name: 'list_projects', arguments: {} });
    assert.equal(JSON.parse(result.content[0].text).next_offset, 25);
    assert.equal(requests[0].url, '/functions/v1/api/catalog?collection=projects&limit=25&offset=0');
    assert.equal(requests[0].token, 'test-token');
    await client.callTool({ name: 'list_findings', arguments: { project_id: project, offset: 25 } });
    assert.match(requests.at(-1).url, /offset=25&project_id=/);
    const invalid = await client.callTool({ name: 'list_findings', arguments: { project_id: 'invalid' } });
    assert.equal(invalid.isError, true);
    assert.equal(requests.length, 2);
    const missing = await client.callTool({ name: 'list_reports', arguments: { project_id: project } });
    assert.equal(missing.isError, true);
    assert.match(missing.content[0].text, /404/);
    if (comments) {
      await client.callTool({ name: 'add_finding_comment', arguments: { finding_id: project, content: 'Review complete' } });
      assert.equal(requests.at(-1).method, 'POST');
      assert.equal(requests.at(-1).url, '/functions/v1/api/vulnerabilities/' + project + '/comments');
      assert.deepEqual(JSON.parse(requests.at(-1).body), { content: 'Review complete' });
    }
  });
}
