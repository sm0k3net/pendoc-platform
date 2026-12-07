import DOMPurify from 'dompurify';

export async function diagramImage(source: string): Promise<string> {
  if (!source.trim() || source.length > 64000) throw new Error('Diagram is empty or exceeds 64,000 characters.');
  const { renderMermaidSVG } = await import('beautiful-mermaid');
  const svg = renderMermaidSVG(source, { bg: '#ffffff', fg: '#183341', accent: '#08796d', font: 'Arial' });
  const clean = DOMPurify.sanitize(svg.replace(/^\s*@import[^\n]*$/gm, ''), {
    USE_PROFILES: { svg: true, svgFilters: true },
    FORBID_TAGS: ['script', 'foreignObject', 'image', 'use', 'a', 'animate', 'set'],
    FORBID_ATTR: ['href', 'xlink:href'],
  });
  return 'data:image/svg+xml;base64,' + btoa(Array.from(new TextEncoder().encode(clean), b => String.fromCharCode(b)).join(''));
}

export async function reportDiagram(source: string, label: string): Promise<string> {
  try {
    return '<img alt="' + label + '" src="' + await diagramImage(source) + '">';
  } catch {
    const pre = document.createElement('pre');
    pre.textContent = source;
    return pre.outerHTML;
  }
}
