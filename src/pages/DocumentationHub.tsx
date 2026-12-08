import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, ExternalLink, FileText, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { Footer } from '@/components/common/Footer';
import { DocsSidebar } from '@/components/common/DocsSidebar';
import { knowledgeBaseGuides } from '@/content/knowledgeBase';
import { useLanguage } from '@/contexts/LanguageContext';
import { functionUrl } from '@/integrations/supabase/client';
import { useEffect } from 'react';

export default function DocumentationHub() {
  const { language } = useLanguage();

  useEffect(() => {
    document.title = 'PenDoc Documentation Hub';
  }, []);

  const ru = language === 'ru';
  return (
    <div className="flex min-h-screen bg-background">
      <DocsSidebar />

      <div className="flex min-h-screen flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-border/50 bg-background/80 backdrop-blur-lg">
          <div className="flex h-14 items-center justify-between px-4 sm:px-6">
            <nav className="flex items-center gap-1 text-sm text-muted-foreground">
              <Link to="/" className="hover:text-foreground">Home</Link>
              <span className="mx-1">/</span>
              <span className="text-foreground font-medium">Documentation</span>
            </nav>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Button variant="ghost" size="sm" asChild>
                <Link to="/">
                  <ArrowLeft className="h-4 w-4 mr-1" />
                  Back
                </Link>
              </Button>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 py-8">
          <div className="mx-auto max-w-3xl space-y-10">
            <section className="rounded-2xl border border-l-4 border-l-primary bg-card p-6 md:p-9">
              <img src="/pendoc-mark.svg" alt="" className="mb-4 h-10 w-10" />
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">{ru ? 'Документация PenDoc' : 'PenDoc documentation'}</h1>
              <p className="text-lg text-muted-foreground max-w-3xl leading-relaxed">
                {ru ? 'Работа с проектами, подключение агентов и передача результатов заказчику.' : 'Manage assessments, connect reporting agents and deliver results to clients.'}
              </p>
            </section>

            <section id="agents" className="scroll-mt-20 space-y-4 rounded-2xl border bg-card p-6">
              <h2 className="text-2xl font-semibold">{ru ? 'Подключение агента через MCP' : 'Connect an MCP agent'}</h2>
              <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed">
                <li>{ru ? 'Создайте отдельный токен интеграции в Settings → API Tokens.' : 'Create an integration token in Settings → API Tokens.'}</li>
                <li>{ru ? 'В копии репозитория установите адаптер: Node.js 22+, затем npm ci --prefix integrations/mcp.' : 'In a checkout, install the adapter with Node.js 22+ and npm ci --prefix integrations/mcp.'}</li>
                <li>{ru ? 'Настройте stdio-клиент на запуск node с абсолютным путём к server.mjs. Передайте токен через секреты клиента.' : 'Configure your stdio client to launch node with the absolute path to server.mjs. Supply the token through the client’s secret store.'}</li>
              </ol>
              <pre className="overflow-auto rounded-lg bg-muted p-3 text-xs">{JSON.stringify({mcpServers:{pendoc:{command:'node',args:['/path/to/pendoc/integrations/mcp/server.mjs'],env:{PENDOC_API_URL:functionUrl('api'),PENDOC_API_TOKEN:'<token>'}}}},null,2)}</pre>
              <p className="text-sm text-muted-foreground">{ru ? 'Проверьте подключение через list_projects. Для list_findings и list_reports передайте project_id. Комментарии включаются отдельно через PENDOC_ALLOW_COMMENTS=true.' : 'Verify with list_projects. Pass project_id to list_findings and list_reports. Set PENDOC_ALLOW_COMMENTS=true to enable review comments.'}</p>
              <Link className="text-primary underline" to="/api-docs">{ru ? 'Справочник REST API' : 'REST API reference'}</Link>
            </section>
            <section className="space-y-2 rounded-2xl border p-6">
              <h2 className="text-xl font-semibold">{ru ? 'Выбор отчёта' : 'Choose a report'}</h2>
              <p>{ru ? 'В диалоге генерации выберите технический отчёт для инженеров или резюме для руководства. Резюме содержит до пяти приоритетов. Оба шаблона доступны на русском и английском, в HTML и через печать в PDF.' : 'Use the technical assessment for engineers or the executive brief for decision-makers. The brief highlights up to five remediation priorities. Both templates support English, Russian, HTML download and print to PDF.'}</p>
            </section>
            <section className="grid md:grid-cols-2 gap-6">
              {knowledgeBaseGuides.map((guide) => {
                const Icon = guide.audience === 'Pentesters' ? BookOpen : Users;
                const title = language === 'ru' && guide.titleRu ? guide.titleRu : guide.title;
                const summary = language === 'ru' && guide.summaryRu ? guide.summaryRu : guide.summary;
                return (
                  <Card key={guide.slug} className="border-border/70 shadow-sm">
                    <CardHeader>
                      <div className="flex items-center justify-between gap-3">
                        <div className="inline-flex rounded-xl bg-primary/10 p-3 text-primary">
                          <Icon className="h-5 w-5" />
                        </div>
                        <Badge variant="secondary">{guide.readingTime}</Badge>
                      </div>
                      <CardTitle className="text-2xl">{title}</CardTitle>
                      <CardDescription>{summary}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="outline">{guide.audience}</Badge>
                        <Badge variant="outline">Updated {guide.updatedAt}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed">{guide.description}</p>
                      <Button asChild className="w-full sm:w-auto">
                        <Link to={`/docs/${guide.slug}`}>
                          <FileText className="h-4 w-4 mr-2" />
                          Open guide
                        </Link>
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </section>

            <section className="rounded-3xl border border-border bg-muted/20 p-8">
              <h2 className="text-2xl font-bold mb-3">Public learning resources</h2>
              <p className="text-muted-foreground max-w-3xl leading-relaxed mb-4">
                PenDoc also publishes public educational articles on penetration testing, vulnerability management, scanners, standards,
                and reporting. Article links are featured on the landing page for search visibility and content discovery.
              </p>
              <Button variant="outline" asChild>
                <Link to="/">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  View featured articles on the home page
                </Link>
              </Button>
            </section>
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
}
