import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import SeoPortalShell from '@/components/seo/SeoPortalShell';
import RenderedCaptureButton from '@/components/seo/RenderedCaptureButton';
import SeoPanel from '@/components/seo/SeoPanel';
import { Button } from '@/components/ui/button';
import { getSeoDocuments, saveSeoPage, publishSeoPage } from '@/lib/seo/api';
import { highlightMarks } from '@/lib/seo/markers';
import type { SeoDocument, SeoMark } from '@/lib/seo/types';
function Editor({ initial }: { initial: SeoDocument }) {
  const [doc,setDoc]=useState(initial); const [marks,setMarks]=useState<SeoMark[]>([]); const [busy,setBusy]=useState(false); const [capturing,setCapturing]=useState(false); const [message,setMessage]=useState(''); const queryClient=useQueryClient();
  async function save(publish=false) {
    setBusy(true);setMessage('');
    try { const saved=await saveSeoPage(doc);setDoc(saved);if(publish){const updatedAt=await publishSeoPage(saved);setDoc({...saved,updatedAt});}await queryClient.invalidateQueries({queryKey:['seo-documents']});setMessage(publish?'Metadata published to the API. Rebuild and deploy the site to update static HTML and the public metadata bundle.':'Metadata draft saved.'); }
    catch(e){setMessage(e instanceof Error?e.message:'Save failed');}finally{setBusy(false);}
  }
  return <SeoPortalShell pageTitle={`Page SEO: ${doc.title}`} pageDescription="Edit metadata for this code-authored page. The page body is maintained in the website source.">
    <div className="mb-4 flex flex-wrap items-center gap-3"><Link to="/admin/seo" className="mr-auto text-sm text-blue-700 underline">Back to SEO overview</Link><Button variant="outline" disabled={busy||capturing} onClick={()=>void save()}>Save draft</Button><Button disabled={busy||capturing} onClick={()=>void save(true)}>Save & publish metadata</Button></div>
    <p role="status" className="mb-4 text-sm">{message}</p><div className="mb-4"><RenderedCaptureButton onBusy={setCapturing} documents={[doc]} disabled={busy||capturing} onSaved={updated=>{if(updated[0])setDoc(current=>({...current,html:updated[0].html,title:updated[0].title,capture:updated[0].capture,updatedAt:updated[0].updatedAt,publishedFields:updated[0].publishedFields}));void queryClient.invalidateQueries({queryKey:['seo-documents']});}} /></div><div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_440px]">
      <article id="seo-content-editor" tabIndex={-1} className="min-w-0 rounded-xl border bg-white p-6"><p className="mb-4 text-xs text-slate-500">{doc.capture?.source === 'rendered' ? `Rendered content captured from ${doc.capture.origin}` : 'Content from the most recently imported build'} · {doc.path}. Edit the page body in the website source.</p><div className="prose max-w-none overflow-x-auto [&_.yoast-text-mark]:bg-yellow-200 [&_mark]:bg-yellow-200" dangerouslySetInnerHTML={{__html:highlightMarks(doc.html,marks)}} /></article>
      <SeoPanel value={doc} capture={doc.capture} onContentNavigate={()=>{document.getElementById("seo-content-editor")?.scrollIntoView({block:"start"});document.getElementById("seo-content-editor")?.focus();}} documentId={doc.id} kind="page" path={doc.path} revision={doc.updatedAt} slugLocked htmlContent={doc.html} fallbackTitle={doc.title} locale={doc.locale} onChange={patch=>setDoc(current=>({...current,...patch}))} onHighlight={setMarks} />
    </div>
  </SeoPortalShell>;
}
export default function SeoPageEditor() {
  const {id}=useParams(); const query=useQuery({queryKey:['seo-documents'],queryFn:getSeoDocuments});
  if(query.isPending)return <p className="p-8" role="status">Loading page…</p>;
  if(query.error)return <p className="p-8" role="alert">{query.error.message}</p>;
  const doc=query.data.find(item=>item.id===id&&item.kind==='page');
  return doc?<Editor key={doc.id} initial={doc} />:<p className="p-8">Page not found. <Link to="/admin/seo">Return to SEO overview</Link></p>;
}
