import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { buildGuidance, guidanceType, type GuidanceContext, type GuidanceField } from '@/lib/seo/guidance';
import { suggestInternalLinks } from '@/lib/seo/linkSuggestions';
import type { SeoAnalysis, SeoDocument, SeoMark } from '@/lib/seo/types';
import { Button } from '@/components/ui/button';
export default function SeoGuidance({doc,result,documents=[],siteUrl,editorHref,onEdit,onHighlight,linksLoading=false,linksError=false}: {
  doc:GuidanceContext & {id?:string};result?:SeoAnalysis;documents?:SeoDocument[];siteUrl:string;editorHref?:string;
  onEdit?:(field:GuidanceField,marks:SeoMark[])=>void;onHighlight?:(id:string,marks:SeoMark[])=>void;linksLoading?:boolean;linksError?:boolean;
}) {
  const [copyMessage,setCopyMessage]=useState('');
  const items=useMemo(()=>buildGuidance(doc,result),[doc,result]);
  const links=useMemo(()=>suggestInternalLinks({...doc,id:doc.id||'unsaved'},documents,siteUrl),[doc,documents,siteUrl]);
  const copy=async(value:string)=>{try{await navigator.clipboard.writeText(value);setCopyMessage('Copied URL.');}catch{setCopyMessage('Copy is unavailable. Select the URL shown below.');}};
  return <section aria-label="Recommended next actions" className="space-y-4">
    <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm"><h3 className="font-semibold">Recommended next actions</h3><p className="mt-1">Guidance for a {guidanceType(doc)} page. These recommendations do not alter your original Yoast score.</p><p className="mt-2 text-xs">Content source: {doc.capture?.source || (doc.kind==='post'?'CMS content':'unverified build inventory')}{doc.capture?.capturedAt && <> · {new Date(doc.capture.capturedAt).toLocaleString()}</>}{doc.capture?.origin && <> · {doc.capture.origin}</>}</p>{doc.capture?.words !== undefined && <p className="mt-1 text-xs">{doc.capture.words} words · {doc.capture.images} images · {doc.capture.links} links captured</p>}</div>
    {!result && <p className="text-sm text-slate-600">Run a current analysis to populate assessment-specific recommendations.</p>}
    {items.map(item=><article key={item.id} className="space-y-2 rounded-lg border p-3 text-sm">
      <div className="flex items-center gap-2"><span className={`rounded px-2 py-1 text-xs ${item.priority==='high'?'bg-red-50 text-red-800':item.priority==='medium'?'bg-amber-50 text-amber-900':'bg-slate-100 text-slate-700'}`}>{item.priority==='low'?'Context review':`${item.priority} priority`}</span><h4 className="font-semibold">{item.title}</h4></div>
      <p>{item.action}</p>{item.evidence && <blockquote className="break-words border-l-2 pl-3 text-xs text-slate-600">Current content: {item.evidence}</blockquote>}
      <details className="text-xs text-slate-500"><summary className="cursor-pointer">Why this was flagged</summary><p className="mt-2">{item.reason}</p></details>
      {onEdit ? <Button type="button" variant="outline" size="sm" onClick={()=>onEdit(item.field,item.marks)}>{item.field==='capture'?'Refresh content':item.field==='content'||item.field==='links'||item.field==='images'?'Review content':`Review ${item.field}`}</Button> : editorHref && <Link className="inline-block text-blue-700 underline" to={`${editorHref}#seo-${item.field}`}>Open editor</Link>}
      {!!item.marks.length && onHighlight && <Button type="button" variant="ghost" size="sm" onClick={()=>onHighlight(`guidance:${item.id}`,item.marks)}>Highlight passage</Button>}
    </article>)}
    {result && !items.length && <p className="text-sm text-emerald-800">No current action items from these checks. Factual accuracy and reader usefulness still need editorial review.</p>}
    <div className="space-y-3 rounded-lg border p-3"><h3 className="font-semibold">Suggested internal links</h3><p className="text-xs text-slate-600">Suggestions use topic overlap in published content. Review the destination and add a link only where it helps the reader.</p>
      {linksLoading?<p role="status">Loading published content…</p>:linksError?<p role="alert">The link inventory could not be loaded. Retry by reopening this tab.</p>:!links.length?<p className="text-sm text-slate-500">No strong new matches found. Existing links, noindex pages and unpublished content are excluded.</p>:links.map(link=><article key={link.key} className="space-y-2 border-t pt-3 text-sm">
        <a href={link.href} target="_blank" rel="noopener noreferrer" className="font-semibold text-blue-700 underline">{link.title}</a>{link.cornerstone&&<span className="ml-2 rounded bg-amber-50 px-2 py-1 text-xs">Cornerstone</span>}
        <p>Suggested anchor: <strong>{link.anchor}</strong></p>{link.excerpt&&<p className="text-xs text-slate-600">Possible placement: “{link.excerpt}”</p>}
        <input aria-label={`Link URL: ${link.title}`} readOnly value={link.href} className="w-full rounded border p-2 text-xs" onFocus={e=>e.target.select()} />
        <Button type="button" size="sm" variant="outline" onClick={()=>void copy(link.href)}>Copy URL</Button>
      </article>)}<p role="status" className="text-xs">{copyMessage}</p>
    </div>
  </section>;
}
