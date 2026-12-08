# Connect an agent to PenDoc

[Русский](README.ru.md)

The local Node.js adapter speaks MCP over stdio and calls the PenDoc REST API over HTTPS. Use Node.js 22 or later. Deploy the matching `api` Edge Function before connecting.

1. Run `npm ci --prefix integrations/mcp` in the repository checkout.
2. In PenDoc open **Settings → API Tokens** and create a dedicated token. Copy your deployment's REST base URL from **Docs → API**.
3. Configure your MCP client to launch the process shown below. Use an absolute path. Supply the secret through your client's secret manager or a protected local configuration. Restart the client.

```json
{
  "mcpServers": {
    "pendoc": {
      "command": "node",
      "args": ["/absolute/path/to/pendoc/integrations/mcp/server.mjs"],
      "env": {
        "PENDOC_API_URL": "https://supabase.example.org/functions/v1/api",
        "PENDOC_API_TOKEN": "<token>"
      }
    }
  }
}
```

Call `list_projects`, then pass a returned `project_id` to `list_findings` or `list_reports`. These tools return metadata for projects owned by the token holder. For pagination pass the returned `next_offset` as `offset` until it is null. The default page size is 25, maximum 100.

Set `PENDOC_ALLOW_COMMENTS=true` to expose `add_finding_comment(finding_id, content)`. Each successful call appends one comment. The default tool set is read-only. The underlying REST token retains its account permissions. Revoke it in Settings when retiring the integration.

HTTP 401 indicates an authentication problem. For HTTP 404 check the function version, URL and project ownership. Unencrypted HTTP is supported only on loopback for local development. Run `npm test --prefix integrations/mcp` for a connection test against a local fixture.
