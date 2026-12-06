import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useLanguage } from '@/contexts/LanguageContext';
import { ToolsPanel } from './ToolsPanel';
import { ServicesPanel } from './LinksPanel';
import { DataPanel } from './DataPanel';
import { SelectedItem } from '@/pages/Dashboard';
import { Wrench, Database, Link, ChevronDown } from 'lucide-react';

interface DashboardSidebarProps {
  onSelectItem: (item: SelectedItem) => void;
  selectedItem: SelectedItem;
  refreshTrigger: number;
  onRefresh: () => void;
  selectedProjectId?: string | null;
}

export function DashboardSidebar({ onSelectItem, selectedItem, refreshTrigger, onRefresh, selectedProjectId }: DashboardSidebarProps) {
  const { t, language } = useLanguage();
  const [activeToolTab, setActiveToolTab] = useState<'tools' | 'services'>('tools');

  return (
    <div className="h-full min-h-0 flex flex-col bg-sidebar border-r border-sidebar-border overflow-hidden animate-fade-in">
      <details className="group border-b border-sidebar-border">
        <summary className="flex cursor-pointer items-center gap-2 px-4 py-3 text-sm font-medium hover:bg-sidebar-accent focus-visible:outline-primary">
          <Wrench className="h-4 w-4 text-primary" />
          {language === 'ru' ? 'Инструменты и сервисы' : 'Tools and services'}
          <ChevronDown className="ml-auto h-4 w-4 transition-transform group-open:rotate-180 motion-reduce:transition-none" />
        </summary>
        <Tabs value={activeToolTab} onValueChange={(value) => setActiveToolTab(value as 'tools' | 'services')} className="w-full">
          <div className="px-3 pb-3">
            <TabsList className="grid w-full grid-cols-2 h-10 bg-sidebar-accent/50 rounded-xl p-1">
              <TabsTrigger value="tools" className="text-xs gap-1.5 data-[state=active]:bg-background">
                <Wrench className="h-3.5 w-3.5" />
                {t.dashboard.tools}
              </TabsTrigger>
              <TabsTrigger value="services" className="text-xs gap-1.5 data-[state=active]:bg-background">
                <Link className="h-3.5 w-3.5" />
                {t.ui?.services || 'Services'}
              </TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="tools" className="m-0 max-h-56 overflow-y-auto overscroll-contain animate-fade-in px-1 pb-2">
            <ToolsPanel projectId={selectedProjectId} />
          </TabsContent>
          <TabsContent value="services" className="m-0 max-h-48 overflow-y-auto overscroll-contain animate-fade-in px-1 pb-2">
            <ServicesPanel />
          </TabsContent>
        </Tabs>
      </details>

      {/* Data Section */}
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
        <div className="px-3 pt-3 pb-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
          <Database className="h-3.5 w-3.5 text-primary" />
          <span className="text-xs font-semibold text-sidebar-foreground uppercase tracking-wider">{t.dashboard.data}</span>
          </div>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-1 pb-3">
          <DataPanel 
            onSelectItem={onSelectItem} 
            selectedItem={selectedItem}
            refreshTrigger={refreshTrigger}
            onRefresh={onRefresh}
          />
        </div>
      </div>
    </div>
  );
}
