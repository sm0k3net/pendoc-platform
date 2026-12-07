import { useEffect, useState } from 'react';
import { diagramImage } from '@/lib/diagramImage';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';

export function DiagramViewer({ source, title, onExpand }: { source: string; title: string; onExpand?: () => void }) {
  const { language } = useLanguage();
  const ru = language === 'ru';
  const [image, setImage] = useState('');
  const [issue, setIssue] = useState('');
  const [zoom, setZoom] = useState(100);

  useEffect(() => {
    let current = true;
    setImage(''); setIssue(''); setZoom(100);
    diagramImage(source).then(url => { if (current) setImage(url); })
      .catch(() => { if (current) setIssue(ru ? 'Не удалось построить схему. Исходный текст доступен ниже.' : 'Unable to render this diagram. The source is available below.'); });
    return () => { current = false; };
  }, [source, ru]);

  const downloadPng = async () => {
    try {
      const img = new Image();
      img.src = image;
      await img.decode();
      const canvas = document.createElement('canvas');
      const scale = Math.min(2, 4096 / Math.max(img.naturalWidth, img.naturalHeight, 1));
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error();
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png'); a.download = title + '.png'; a.click();
    } catch { setIssue(ru ? 'Не удалось сохранить PNG.' : 'PNG export failed.'); }
  };

  return <div className="space-y-3 min-w-0">
    <div className="flex flex-wrap items-center gap-2">
      <label className="flex items-center gap-2 text-sm">{ru ? 'Масштаб' : 'Zoom'}
        <input type="range" min="50" max="200" step="10" value={zoom} onChange={e => setZoom(Number(e.target.value))} disabled={!image} />
        <output className="w-12 tabular-nums">{zoom}%</output>
      </label>
      {onExpand && <Button size="sm" variant="outline" onClick={onExpand}>{ru ? 'Развернуть' : 'Expand'}</Button>}
      {image && <><Button asChild size="sm" variant="outline"><a href={image} download={title + '.svg'}>SVG</a></Button>
        <Button size="sm" variant="outline" onClick={downloadPng}>PNG</Button></>}
    </div>
    {image && <div className="max-h-[64vh] overflow-auto rounded-lg border bg-white p-3"><img src={image} alt={title} style={{ width: zoom + '%', maxWidth: 'none' }} /></div>}
    {issue && <p role="status" className="text-sm text-muted-foreground">{issue}</p>}
    {!image && !issue && <p role="status">{ru ? 'Построение схемы…' : 'Rendering diagram…'}</p>}
    <details className="rounded-lg border p-3 text-sm"><summary className="cursor-pointer">{ru ? 'Исходный текст Mermaid' : 'Mermaid source'}</summary>
      <pre className="mt-2 max-h-56 overflow-auto">{source}</pre></details>
  </div>;
}
