import { functionUrl } from '@/integrations/supabase/client';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Book, Code, Key, ArrowLeft, Copy, Check, ChevronDown, ChevronRight,
  ExternalLink, Shield, Cpu, FileBarChart2, AlertTriangle, Zap,
  Users, FolderOpen, FileText, Bug, BarChart2, Layers, Terminal,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { Footer } from '@/components/common/Footer';
import { DocsSidebar } from '@/components/common/DocsSidebar';

interface Endpoint {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  description: string;
  notes?: string;
  requestBody?: Record<string, unknown>;
  responseExample?: Record<string, unknown>;
}

const endpoints: Record<string, { icon: React.ElementType; summary: string; items: Endpoint[] }> = {
  Projects: {
    icon: FolderOpen,
    summary: 'Create and manage pentest projects, including scope, dates, environment model, and team shares.',
    items: [
      {
        method: 'GET',
        path: '/projects',
        description: 'List all your projects',
        responseExample: { projects: [{ id: 'uuid', name: 'My Project', description: '...', client_id: 'uuid', environment: 'external', created_at: '...' }] },
      },
      {
        method: 'GET',
        path: '/projects/:id',
        description: 'Get a specific project with full details including scope and rules of engagement',
        responseExample: { project: { id: 'uuid', name: 'My Project', description: '...', environment: 'external', model_external: 'black_box', start_date: '2024-01-01', end_date: '2024-01-31', scope: { urls: [], ips: [], fqdns: [] }, rules_of_engagement: '...' } },
      },
      {
        method: 'POST',
        path: '/projects',
        description: 'Create a new project',
        requestBody: { name: 'Project Name', description: 'Optional description' },
        responseExample: { project: { id: 'uuid', name: 'Project Name' } },
      },
      {
        method: 'PUT',
        path: '/projects/:id',
        description: 'Update project name or description',
        requestBody: { name: 'Updated Name', description: 'Updated description' },
        responseExample: { project: { id: 'uuid', name: 'Updated Name' } },
      },
      {
        method: 'DELETE',
        path: '/projects/:id',
        description: 'Delete a project and all its contents',
        responseExample: { success: true },
      },
      {
        method: 'GET',
        path: '/projects/:id/folders',
        description: 'List all folders in a project',
        responseExample: { folders: [{ id: 'uuid', name: 'Folder Name', parent_id: null }] },
      },
      {
        method: 'GET',
        path: '/projects/:id/files',
        description: 'List all files in a project',
        responseExample: { files: [{ id: 'uuid', name: 'file.txt', content: '...', file_type: 'note' }] },
      },
      {
        method: 'GET',
        path: '/projects/:id/vulnerabilities',
        description: 'List all vulnerabilities in a project',
        responseExample: { vulnerabilities: [{ id: 'uuid', title: 'SQL Injection', severity: 'high', cvss_score: 8.5, status: 'open' }] },
      },
      {
        method: 'GET',
        path: '/projects/:id/shares',
        description: 'List project shares',
        responseExample: { shares: [{ id: 'uuid', shared_with_email: 'user@example.com', permission: 'read' }] },
      },
      {
        method: 'POST',
        path: '/projects/:id/shares',
        description: 'Share project with a user',
        requestBody: { email: 'user@example.com', permission: 'read' },
        responseExample: { share: { id: 'uuid', shared_with_email: 'user@example.com' } },
      },
      {
        method: 'DELETE',
        path: '/projects/:id/shares/:shareId',
        description: 'Remove a share',
        responseExample: { success: true },
      },
    ],
  },
  Folders: {
    icon: FolderOpen,
    summary: 'Organise project files into nested folder hierarchies.',
    items: [
      {
        method: 'GET',
        path: '/folders/:id',
        description: 'Get a specific folder with its files',
        responseExample: { folder: { id: 'uuid', name: 'Folder Name', files: [] } },
      },
      {
        method: 'POST',
        path: '/folders',
        description: 'Create a new folder',
        requestBody: { project_id: 'uuid', name: 'Folder Name', parent_id: 'optional-uuid' },
        responseExample: { folder: { id: 'uuid', name: 'Folder Name' } },
      },
      {
        method: 'PUT',
        path: '/folders/:id',
        description: 'Rename or move a folder',
        requestBody: { name: 'New Name', parent_id: 'optional-new-parent' },
        responseExample: { folder: { id: 'uuid', name: 'New Name' } },
      },
      {
        method: 'DELETE',
        path: '/folders/:id',
        description: 'Delete a folder and its contents',
        responseExample: { success: true },
      },
      {
        method: 'GET',
        path: '/folders/:id/files',
        description: 'List files in a folder',
        responseExample: { files: [{ id: 'uuid', name: 'file.txt' }] },
      },
    ],
  },
  Files: {
    icon: FileText,
    summary: 'Create, read, update, and delete notes, evidence, scripts, and other project files.',
    items: [
      {
        method: 'GET',
        path: '/files/:id',
        description: 'Get file details and content',
        responseExample: { file: { id: 'uuid', name: 'file.txt', content: 'File content...', file_type: 'note', mime_type: 'text/plain' } },
      },
      {
        method: 'POST',
        path: '/files',
        description: 'Create a new file',
        requestBody: { project_id: 'uuid', folder_id: 'optional-uuid', name: 'file.txt', content: 'Content', file_type: 'note' },
        responseExample: { file: { id: 'uuid', name: 'file.txt' } },
      },
      {
        method: 'PUT',
        path: '/files/:id',
        description: 'Update file name or content',
        requestBody: { name: 'new-name.txt', content: 'Updated content' },
        responseExample: { file: { id: 'uuid', name: 'new-name.txt' } },
      },
      {
        method: 'DELETE',
        path: '/files/:id',
        description: 'Delete a file',
        responseExample: { success: true },
      },
    ],
  },
  Vulnerabilities: {
    icon: Bug,
    summary: 'Full lifecycle management for pentest findings — create, triage, comment, update status, and track retest progress.',
    items: [
      {
        method: 'GET',
        path: '/vulnerabilities',
        description: 'List all vulnerabilities. Filter by project with ?project_id=uuid',
        notes: 'Supports filtering by project_id query parameter. Returns findings newest first.',
        responseExample: { vulnerabilities: [{ id: 'uuid', title: 'SQL Injection', severity: 'high', status: 'open', project_id: 'uuid' }] },
      },
      {
        method: 'GET',
        path: '/vulnerabilities/:id',
        description: 'Get a specific vulnerability with all details',
        responseExample: { vulnerability: { id: 'uuid', title: 'SQL Injection', severity: 'high', likelihood: 'high', cvss_score: 8.5, cvss_vector: 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H', owasp_category: 'web', owasp_item: 'A03:2021 – Injection', tool: 'SQLMap', affected_assets: ['https://example.com/login'], detailed_description: '...', remediation: '...' } },
      },
      {
        method: 'POST',
        path: '/vulnerabilities',
        description: 'Create a new vulnerability (all standard fields supported)',
        requestBody: { project_id: 'uuid', title: 'SQL Injection', description: 'Found SQL injection in login form', severity: 'high', status: 'open', cvss_score: 8.5, cvss_vector: 'CVSS:3.1/...', affected_component: '/login', steps_to_reproduce: '1) Open login form...', proof_of_concept: 'Payload/HTTP request', recommendation: 'Use parameterized queries', references: ['https://owasp.org/...'] },
        responseExample: { vulnerability: { id: 'uuid', title: 'SQL Injection' } },
      },
      {
        method: 'PUT',
        path: '/vulnerabilities/:id',
        description: 'Update a vulnerability — any writable field can be patched',
        requestBody: { title: 'Updated Title', severity: 'critical', status: 'fixed', remediation: 'Updated remediation steps' },
        responseExample: { vulnerability: { id: 'uuid', title: 'Updated Title' } },
      },
      {
        method: 'DELETE',
        path: '/vulnerabilities/:id',
        description: 'Delete a vulnerability',
        responseExample: { success: true },
      },
      {
        method: 'GET',
        path: '/vulnerabilities/:id/comments',
        description: 'Get comments on a vulnerability',
        responseExample: { comments: [{ id: 'uuid', content: 'Comment text', comment_type: 'comment', user_id: 'uuid', created_at: '...' }] },
      },
      {
        method: 'POST',
        path: '/vulnerabilities/:id/comments',
        description: 'Add a comment to a vulnerability',
        requestBody: { content: 'Comment text', comment_type: 'general', parent_id: 'optional-uuid' },
        responseExample: { comment: { id: 'uuid', content: 'Comment text' } },
      },
    ],
  },
  Clients: {
    icon: Users,
    summary: 'Manage client organisations, contact persons, and client-linked project statistics.',
    items: [
      {
        method: 'GET',
        path: '/clients',
        description: 'List all your clients',
        responseExample: { clients: [{ id: 'uuid', company_name: 'Acme Corp', company_website: 'https://acme.com', is_active: true }] },
      },
      {
        method: 'GET',
        path: '/clients/:id',
        description: 'Get a specific client',
        responseExample: { client: { id: 'uuid', company_name: 'Acme Corp', company_website: 'https://acme.com', notes: '...', is_active: true } },
      },
      {
        method: 'POST',
        path: '/clients',
        description: 'Create a new client',
        requestBody: { company_name: 'Acme Corp', company_website: 'https://acme.com', notes: 'Important client', is_active: true },
        responseExample: { client: { id: 'uuid', company_name: 'Acme Corp' } },
      },
      {
        method: 'PUT',
        path: '/clients/:id',
        description: 'Update a client',
        requestBody: { company_name: 'Updated Name', notes: 'Updated notes', is_active: false },
        responseExample: { client: { id: 'uuid', company_name: 'Updated Name' } },
      },
      {
        method: 'DELETE',
        path: '/clients/:id',
        description: 'Delete a client',
        responseExample: { success: true },
      },
      {
        method: 'GET',
        path: '/clients/:id/projects',
        description: 'List all projects for a client',
        responseExample: { projects: [{ id: 'uuid', name: 'Security Assessment', client_id: 'uuid' }] },
      },
      {
        method: 'GET',
        path: '/clients/:id/stats',
        description: 'Get client statistics — project count, vulnerability counts by status',
        responseExample: { stats: { project_count: 5, total_vulnerabilities: 42, open_vulnerabilities: 12, waiting_retest: 3 } },
      },
    ],
  },
  Catalog: {
    icon: Book,
    summary: 'Paged metadata for reporting agents. Every project lookup is checked against the token owner.',
    items: [
      { method: 'GET', path: '/catalog?collection=projects&limit=25&offset=0', description: 'List owned project IDs, names and modification times.' },
      { method: 'GET', path: '/catalog?collection=findings&project_id=:id', description: 'List finding titles, severity, status and CVSS for an owned project.' },
      { method: 'GET', path: '/catalog?collection=reports&project_id=:id', description: 'List saved report metadata, archive status and client visibility.' },
    ],
  },
  Imports: { icon: FileText, summary: 'Import pre-existing assessment data.', items: [
    { method: 'POST', path: '/projects/:id/findings', description: 'Import findings into an owned project.' },
    { method: 'GET', path: '/projects/:id/findings', description: 'List project findings.' },
    { method: 'POST', path: '/reports', description: 'Submit an existing Nmap XML report for import. Requires project_id and xml_content.' },
  ] },
  Profile: {
    icon: Users,
    summary: 'Read and update your own user profile information.',
    items: [
      {
        method: 'GET',
        path: '/profile',
        description: 'Get your profile information',
        responseExample: { profile: { id: 'uuid', email: 'user@example.com', display_name: 'John Doe', first_name: 'John', last_name: 'Doe' } },
      },
      {
        method: 'PUT',
        path: '/profile',
        description: 'Update your profile',
        requestBody: { display_name: 'John Doe', first_name: 'John', last_name: 'Doe' },
        responseExample: { profile: { id: 'uuid', display_name: 'John Doe' } },
      },
    ],
  },
};

const methodColors: Record<string, string> = {
  GET:    'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  POST:   'bg-blue-500/20 text-blue-400 border-blue-500/30',
  PUT:    'bg-amber-500/20 text-amber-400 border-amber-500/30',
  DELETE: 'bg-red-500/20 text-red-400 border-red-500/30',
};

const quickstartSteps = [
  {
    step: '1',
    title: 'Get your API token',
    description: 'Go to Settings → API Tokens and create a new token. Copy the value immediately — it is shown only once.',
    code: '# Store it somewhere safe\nexport PENDOC_TOKEN="pd_xxxxxxxxxxxxxxxx"',
  },
  {
    step: '2',
    title: 'Find a project',
    description: 'Copy a project ID from items. Continue with next_offset when present.',
    code: `curl "${functionUrl('api')}/catalog?collection=projects&limit=25" -H "x-api-token: $PENDOC_TOKEN"`,
  },
  {
    step: '3',
    title: 'Review saved reports',
    description: 'Replace PROJECT_ID with an ID returned by the first request.',
    code: `curl "${functionUrl('api')}/catalog?collection=reports&project_id=$PROJECT_ID" -H "x-api-token: $PENDOC_TOKEN"`,
  },
];

export default function ApiDocs() {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>(
    Object.fromEntries(Object.keys(endpoints).map((k, i) => [k, i === 0]))
  );
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const baseUrl = functionUrl('api');

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const copyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(id);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const generateCurlExample = (endpoint: Endpoint) => {
    let curl = `curl -X ${endpoint.method} "${baseUrl}${endpoint.path}" \\\n  -H "x-api-token: YOUR_API_TOKEN" \\\n  -H "Content-Type: application/json"`;
    if (endpoint.requestBody) {
      curl += ` \\\n  -d '${JSON.stringify(endpoint.requestBody)}'`;
    }
    return curl;
  };

  return (
    <div className="flex min-h-screen bg-background">
      <DocsSidebar />

      <div className="flex min-h-screen flex-1 flex-col lg:pl-64">
        {/* Header */}
        <header className="sticky top-0 z-30 border-b border-border/50 bg-background/80 backdrop-blur-lg">
          <div className="flex h-14 items-center justify-between px-4 sm:px-6">
            <nav className="flex items-center gap-1 text-sm text-muted-foreground">
              <Link to="/" className="hover:text-foreground">Home</Link>
              <span className="mx-1">/</span>
              <Link to="/docs" className="hover:text-foreground">Docs</Link>
              <span className="mx-1">/</span>
              <span className="text-foreground font-medium">API Reference</span>
            </nav>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Button variant="ghost" size="sm" asChild>
                <Link to="/docs">
                  <ArrowLeft className="h-4 w-4 mr-1" />
                  Back
                </Link>
              </Button>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 py-8">
          <div className="mx-auto max-w-3xl space-y-10">

            {/* Title */}
            <section className="rounded-3xl border border-border bg-card/50 p-8 md:p-10">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs text-primary mb-4">
                <Book className="h-3 w-3" />
                API Reference · v1
              </div>
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">PenDoc REST API</h1>
              <p className="text-lg text-muted-foreground leading-relaxed mb-6">
                Manage projects, review findings and query the report inventory. For agent setup, open the <Link className="underline" to="/docs#agents">MCP guide</Link>.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                {[
                  { icon: Shield, label: 'Token-based auth', sub: 'x-api-token header' },
                  { icon: Code, label: 'RESTful JSON', sub: 'application/json' },
                  { icon: Book, label: 'Paged catalog', sub: 'Projects · Findings · Reports' },
                  { icon: Terminal, label: 'curl-friendly', sub: 'Standard HTTP' },
                ].map(({ icon: Icon, label, sub }) => (
                  <div key={label} className="rounded-xl border border-border bg-muted/20 p-3 flex flex-col gap-1">
                    <Icon className="h-4 w-4 text-primary mb-1" />
                    <span className="font-medium leading-tight">{label}</span>
                    <span className="text-xs text-muted-foreground">{sub}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Authentication */}
            <section>
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <Key className="h-5 w-5 text-primary" />
                Authentication
              </h2>
              <div className="bg-card border border-border rounded-xl p-6 space-y-4">
                <p className="text-muted-foreground text-sm">
                  Every request must include your API token in the <code className="bg-muted px-1.5 py-0.5 rounded text-xs">x-api-token</code> header.
                  Generate tokens in <strong>Settings → API Tokens</strong>. Token values are displayed once — store them immediately.
                </p>
                <div className="bg-muted/40 rounded-lg border border-border p-3 font-mono text-sm relative group">
                  <code>x-api-token: pd_xxxxxxxxxxxxxxxx</code>
                  <Button size="icon" variant="ghost" className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => copyCode('x-api-token: pd_xxxxxxxxxxxxxxxx', 'auth-header')}>
                    {copiedCode === 'auth-header' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  </Button>
                </div>
                <div className="grid sm:grid-cols-2 gap-3 text-sm">
                  <div className="rounded-lg border border-border bg-muted/20 p-3">
                    <div className="font-semibold mb-1 flex items-center gap-1.5">
                      <ExternalLink className="h-3.5 w-3.5 text-primary" />
                      Base URL
                    </div>
                    <code className="text-xs break-all">{baseUrl}</code>
                  </div>
                  <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
                    <div className="font-semibold mb-1 flex items-center gap-1.5 text-amber-400">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Authentication errors
                    </div>
                    <p className="text-xs text-muted-foreground">For HTTP 401, check that the token is active and belongs to this deployment.</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Quickstart */}
            <section>
              <h2 className="text-2xl font-bold mb-1 flex items-center gap-2">
                <Zap className="h-5 w-5 text-primary" />
                Quickstart
              </h2>
              <p className="text-muted-foreground text-sm mb-4">Find a project and review its report inventory.</p>
              <div className="space-y-3">
                {quickstartSteps.map(({ step, title, description, code }) => (
                  <div key={step} className="border border-border rounded-xl overflow-hidden">
                    <div className="bg-card px-4 py-3 flex items-start gap-3">
                      <span className="h-6 w-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">{step}</span>
                      <div>
                        <div className="font-semibold text-sm">{title}</div>
                        <div className="text-xs text-muted-foreground mt-0.5">{description}</div>
                      </div>
                    </div>
                    <div className="relative group bg-muted/20 border-t border-border">
                      <pre className="p-4 font-mono text-xs overflow-x-auto whitespace-pre-wrap">{code}</pre>
                      <Button size="icon" variant="ghost" className="absolute right-2 top-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => copyCode(code, `qs-${step}`)}>
                        {copiedCode === `qs-${step}` ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Request format */}
            <section>
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <Code className="h-5 w-5 text-primary" />
                Request &amp; Response Format
              </h2>
              <div className="bg-card border border-border rounded-xl p-6 space-y-4 text-sm">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <h3 className="font-semibold mb-2">Request bodies</h3>
                    <ul className="space-y-1 text-muted-foreground">
                      <li>• Always send <code className="bg-muted px-1 rounded">Content-Type: application/json</code></li>
                      <li>• Body must be valid JSON</li>
                      <li>• <code className="bg-muted px-1 rounded">PUT</code> endpoints are partial — only send fields you want to change</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">Responses</h3>
                    <ul className="space-y-1 text-muted-foreground">
                      <li>• All responses are JSON</li>
                      <li>• Success: wrapped in a named key (e.g. <code className="bg-muted px-1 rounded">project</code>, <code className="bg-muted px-1 rounded">vulnerabilities</code>)</li>
                      <li>• Errors: <code className="bg-muted px-1 rounded">{'{"error":"message"}'}</code></li>
                    </ul>
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Pagination</h3>
                  <p className="text-muted-foreground">
                    Use <code>/catalog</code> for paged reads. Set limit (1–100, default 25) and offset (default 0). Continue with next_offset until it is null. Legacy lists use the deployment's database row limit.
                  </p>
                </div>
              </div>
            </section>

            {/* Endpoints */}
            <section>
              <h2 className="text-2xl font-bold mb-1 flex items-center gap-2">
                <BarChart2 className="h-5 w-5 text-primary" />
                API Endpoints
              </h2>
              <p className="text-muted-foreground text-sm mb-4">
                {Object.values(endpoints).reduce((n, g) => n + g.items.length, 0)} endpoints across {Object.keys(endpoints).length} resource groups.
              </p>
              <div className="space-y-3">
                {Object.entries(endpoints).map(([section, { icon: SectionIcon, summary, items }], sectionIdx) => (
                  <div key={section} className="border border-border rounded-xl overflow-hidden" style={{ animationDelay: `${sectionIdx * 40}ms` }}>
                    <button
                      className="w-full px-4 py-3 bg-card flex items-center justify-between hover:bg-muted/30 transition-colors text-left"
                      onClick={() => toggleSection(section)}
                    >
                      <div className="flex items-start gap-3">
                        <SectionIcon className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                        <div>
                          <div className="font-semibold flex items-center gap-2">
                            {section}
                            <span className="text-xs text-muted-foreground font-normal">({items.length})</span>
                          </div>
                          <div className="text-xs text-muted-foreground mt-0.5 hidden sm:block">{summary}</div>
                        </div>
                      </div>
                      {expandedSections[section]
                        ? <ChevronDown className="h-4 w-4 flex-shrink-0 ml-2" />
                        : <ChevronRight className="h-4 w-4 flex-shrink-0 ml-2" />}
                    </button>

                    {expandedSections[section] && (
                      <div className="divide-y divide-border border-t border-border">
                        {items.map((endpoint, idx) => (
                          <div key={idx} className="p-4 bg-background">
                            <div className="flex items-start gap-3 mb-2">
                              <span className={`px-2 py-0.5 text-xs font-mono font-bold rounded border flex-shrink-0 ${methodColors[endpoint.method]}`}>
                                {endpoint.method}
                              </span>
                              <code className="font-mono text-sm break-all">{endpoint.path}</code>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">{endpoint.description}</p>
                            {endpoint.notes && (
                              <div className="mb-3 text-xs text-amber-400/90 bg-amber-500/5 border border-amber-500/20 rounded-lg px-3 py-2 flex items-start gap-2">
                                <AlertTriangle className="h-3.5 w-3.5 flex-shrink-0 mt-0.5" />
                                {endpoint.notes}
                              </div>
                            )}
                            <div className="mb-3">
                              <p className="text-xs font-semibold text-muted-foreground mb-1.5">Example request:</p>
                              <div className="bg-muted/30 rounded-lg border border-border p-3 font-mono text-xs relative group overflow-x-auto">
                                <pre className="whitespace-pre-wrap">{generateCurlExample(endpoint)}</pre>
                                <Button size="icon" variant="ghost" className="absolute right-2 top-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                                  onClick={() => copyCode(generateCurlExample(endpoint), `curl-${section}-${idx}`)}>
                                  {copiedCode === `curl-${section}-${idx}` ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                                </Button>
                              </div>
                            </div>
                            {endpoint.responseExample && (
                              <div>
                                <p className="text-xs font-semibold text-muted-foreground mb-1.5">Example response:</p>
                                <div className="bg-muted/30 rounded-lg border border-border p-3 font-mono text-xs overflow-x-auto">
                                  <pre>{JSON.stringify(endpoint.responseExample, null, 2)}</pre>
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Error Handling */}
            <section>
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-primary" />
                Error Handling
              </h2>
              <div className="bg-card border border-border rounded-xl p-6 space-y-4">
                <p className="text-muted-foreground text-sm">
                  All errors return JSON with an <code className="bg-muted px-1.5 py-0.5 rounded text-xs">error</code> field.
                  Use HTTP status codes to classify failures in your integration:
                </p>
                <div className="bg-muted/30 rounded-lg border border-border p-3 font-mono text-sm">
                  <pre>{JSON.stringify({ error: 'Descriptive error message' }, null, 2)}</pre>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border text-left text-muted-foreground text-xs uppercase tracking-wider">
                        <th className="pb-2 pr-4">Code</th>
                        <th className="pb-2 pr-4">Meaning</th>
                        <th className="pb-2">Common causes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/50">
                      {[
                        ['200', 'emerald', 'OK', 'Request succeeded'],
                        ['201', 'blue', 'Created', 'Resource created successfully'],
                        ['400', 'amber', 'Bad Request', 'Missing or invalid parameters in body'],
                        ['401', 'red', 'Unauthorized', 'Missing or invalid x-api-token header'],
                        ['404', 'red', 'Not Found', 'Resource ID does not exist or is not accessible'],
                        ['500', 'red', 'Server Error', 'Unexpected internal error — contact support if persistent'],
                      ].map(([code, color, meaning, cause]) => (
                        <tr key={code}>
                          <td className="py-2 pr-4">
                            <span className={`bg-${color}-500/20 text-${color}-400 px-2 py-0.5 rounded font-mono text-xs border border-${color}-500/30`}>{code}</span>
                          </td>
                          <td className="py-2 pr-4 font-medium text-sm">{meaning}</td>
                          <td className="py-2 text-muted-foreground text-xs">{cause}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            {/* Enum Values */}
            <section>
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <Layers className="h-5 w-5 text-primary" />
                Enum Values
              </h2>
              <div className="bg-card border border-border rounded-xl p-6 grid sm:grid-cols-2 gap-6">
                {[
                  ['Vulnerability severity', ['critical', 'high', 'medium', 'low', 'info']],
                  ['Vulnerability likelihood', ['high', 'medium', 'low']],
                  ['Vulnerability status', ['open', 'fixed', 'accepted', 'ignored', 'retest', 'false_positive', 'validated']],
                  ['Retest status', ['no_retest', 'waiting', 'completed']],
                  ['OWASP category', ['web', 'api', 'mobile', 'ai']],
                  ['Project environment', ['external', 'internal', 'both']],
                  ['Testing model', ['black_box', 'gray_box', 'white_box']],
                  ['Share permission', ['read', 'read_write', 'read_write_add']],
                  ['Comment type', ['general', 'comment', 'action_item', 'annotation', 'question']],
                  ['File type', ['note', 'report', 'screenshot', 'evidence', 'script', 'other']],
                ].map(([label, values]) => (
                  <div key={label as string}>
                    <h3 className="font-semibold text-sm mb-2">{label as string}</h3>
                    <div className="flex flex-wrap gap-1.5">
                      {(values as string[]).map(v => (
                        <code key={v} className="bg-muted px-2 py-0.5 rounded text-xs">{v}</code>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-xl border bg-card p-6">
              <h2 className="text-xl font-semibold">Agent access</h2>
              <p className="mt-2 text-muted-foreground">The stdio MCP adapter connects to this API using a token stored by your agent client. Report generation uses a separate authenticated Edge Function.</p>
              <Link className="mt-3 inline-block text-primary underline" to="/docs#agents">Installation and tool permissions</Link>
            </section>

          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
}