import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';

if (!URL.canParse(process.env.PENDOC_API_URL)) throw new Error('Set PENDOC_API_URL to the PenDoc REST API base URL.');
const base = new URL(process.env.PENDOC_API_URL);
const token = process.env.PENDOC_API_TOKEN;
const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(base.hostname);
if (!token || (base.protocol !== 'https:' && !(loopback && base.protocol === 'http:')) || base.username || base.password || base.search || base.hash) {
  throw new Error('Set PENDOC_API_URL to an HTTPS API base (HTTP is supported on loopback) and provide PENDOC_API_TOKEN.');
}
base.pathname = base.pathname.replace(/\/*$/, '/');
const server = new McpServer({ name: 'pendoc', version: '0.1.0' });
const pagination = { limit: z.number().int().min(1).max(100).default(25), offset: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER - 100).default(0) };

async function call(path, options = {}) {
  try {
    const response = await fetch(new URL(path, base), {
      ...options, headers: { 'x-api-token': token, 'Content-Type': 'application/json' },
      redirect: 'error', signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) throw new Error('PenDoc returned HTTP ' + response.status);
    return { content: [{ type: 'text', text: JSON.stringify(await response.json()) }] };
  } catch (error) {
    return { isError: true, content: [{ type: 'text', text: error.message.startsWith('PenDoc returned HTTP') ? error.message : 'PenDoc request failed. Check the API URL, token and network.' }] };
  }
}

for (const [collection, description] of [
  ['projects', 'List projects owned by the token holder.'],
  ['findings', 'List finding titles, severity, CVSS and review status for one project.'],
  ['reports', 'List report metadata and portal visibility for one project.'],
]) {
  const inputSchema = collection === 'projects' ? pagination : { ...pagination, project_id: z.string().uuid() };
  server.registerTool('list_' + collection, { description: description + ' Continue with next_offset until null.', inputSchema, annotations: { readOnlyHint: true } }, async args => {
    const params = new URLSearchParams({ collection, limit: String(args.limit), offset: String(args.offset) });
    if (args.project_id) params.set('project_id', args.project_id);
    return call('catalog?' + params);
  });
}

if (process.env.PENDOC_ALLOW_COMMENTS === 'true') {
  server.registerTool('add_finding_comment', {
    description: 'Append a review comment to an owned finding. Each call creates a separate comment.',
    inputSchema: { finding_id: z.string().uuid(), content: z.string().trim().min(1).max(4000) },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false },
  }, ({ finding_id, content }) => call('vulnerabilities/' + finding_id + '/comments', { method: 'POST', body: JSON.stringify({ content }) }));
}
await server.connect(new StdioServerTransport());
