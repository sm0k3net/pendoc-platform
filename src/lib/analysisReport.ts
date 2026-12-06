import { standaloneReport } from './sanitize';

export function formatAnalysisReport(html: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const cover = doc.querySelector('.cover');
  const contents = doc.createElement('nav');
  contents.setAttribute('aria-label', 'Report sections');
  contents.className = 'report-contents';
  doc.querySelectorAll('h1').forEach((heading, index) => {
    const link = doc.createElement('a');
    heading.id = `analysis-section-${index + 1}`;
    link.href = '#' + heading.id;
    link.textContent = heading.textContent;
    contents.append(link);
  });
  if (contents.childElementCount) cover?.after(contents);
  const style = doc.createElement('style');
  style.textContent = `
    .report-contents { display: flex; flex-wrap: wrap; gap: .6rem 1.5rem; padding: 1rem 0; border-block: 1px solid #cbd5e1; }
    .report-contents a { color: #164e63; text-underline-offset: .2em; }
    .container { overflow-wrap: anywhere; }
    .cover-meta { color: #e2e8f0; }
    p { text-align: start; }
    img { max-width: 100%; height: auto; }
    @media screen and (max-width: 600px) {
      .container { padding: 16px; }
      .cover { margin: -16px -16px 24px; padding: 32px 16px; }
      .priority-section, .summary-grid, .meta-grid, .insight-grid { grid-template-columns: 1fr; }
    }
    @media print {
      h1, h2, h3 { break-after: avoid; }
      .container { padding: 0; }
      .cover { margin: 0; background: white; color: #0f172a; border-bottom: 3px solid #164e63; }
      .cover-title, .cover-meta, .cover-subtitle { color: #0f172a; }
      pre { white-space: pre-wrap; }
    }`;
  doc.head.append(style);
  return standaloneReport(doc.documentElement.outerHTML);
}
