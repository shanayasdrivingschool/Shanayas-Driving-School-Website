import { useState } from 'react';
import { Link } from 'react-router-dom';
import { editorUrl } from '@/lib/seo/model';
import { highlightMarks } from '@/lib/seo/markers';
import type { SeoAnalysis, SeoDocument, SeoMark } from '@/lib/seo/types';
import SeoGuidance from './SeoGuidance';
import SeoAssessmentList from './SeoAssessmentList';

export default function SeoAuditDetails({ doc, result, current, html, documents = [], siteUrl }: { documents?: SeoDocument[]; siteUrl: string; doc: SeoDocument; result?: SeoAnalysis; current: boolean; html: string }) {
  const [opened,setOpened]=useState(false);
  const [active, setActive] = useState(''); const [marks, setMarks] = useState<SeoMark[]>([]);
  const select = (id: string, next: SeoMark[]) => { setActive(active === id ? '' : id); setMarks(active === id ? [] : next); };
  const date = result?.analyzedAt ? new Date(result.analyzedAt) : null;
  return <div className="min-w-72 max-w-xl space-y-2">
    <p className="text-xs text-slate-500">{date && !Number.isNaN(date.getTime()) ? <>Last analysed: <time dateTime={result!.analyzedAt}>{date.toLocaleString()}</time>{!current && ' · Outdated'}</> : 'Not analysed yet'}</p>
    <details className="rounded border p-2" onToggle={e=>setOpened(e.currentTarget.open)}><summary className="cursor-pointer font-semibold">View feedback</summary>
      {opened && <SeoGuidance doc={{...doc,html}} result={current?result:undefined} documents={documents} siteUrl={siteUrl} editorHref={editorUrl(doc)} />}
      {!current ? <p className="mt-3 text-sm text-slate-600">Run analysis to see feedback for the current content and settings.</p> : <div className="mt-3 space-y-4">
        <div><h3 className="mb-2 font-semibold">SEO analysis</h3><SeoAssessmentList results={result?.seoResults || []} active={active} onHighlight={select} /></div>
        <div><h3 className="mb-2 font-semibold">Readability analysis</h3><SeoAssessmentList results={result?.readabilityResults || []} active={active} onHighlight={select} /></div>
        {!!result?.inclusiveResults?.length && <div><h3 className="mb-2 font-semibold">Inclusive language</h3><SeoAssessmentList results={result.inclusiveResults} active={active} onHighlight={select} /></div>}
        {!!marks.length && <div className="max-h-72 overflow-auto rounded border p-3"><p className="mb-2 text-xs font-semibold">Highlighted content preview</p><div className="prose prose-sm [&_mark]:bg-yellow-200" dangerouslySetInnerHTML={{ __html: highlightMarks(html, marks) }} /></div>}
      </div>}
      <Link className="mt-3 inline-block text-blue-700 underline" to={editorUrl(doc)}>Open editor to make changes</Link>
    </details>
  </div>;
}
