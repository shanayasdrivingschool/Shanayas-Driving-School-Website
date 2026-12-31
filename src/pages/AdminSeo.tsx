import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { Star, Play, Square, Save, RefreshCw } from 'lucide-react';
import SeoPortalShell from '@/components/seo/SeoPortalShell';
import SeoScore from '@/components/seo/SeoScore';
import RenderedCaptureButton from '@/components/seo/RenderedCaptureButton';
import SeoAuditDetails from '@/components/seo/SeoAuditDetails';
import { suggestKeyphrases } from '@/lib/seo/suggestions';
import SeoSettingsForm from '@/components/seo/SeoSettingsForm';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { getSeoDocuments, getSeoSettings, getAnalysisCache, saveAnalysisCache, saveBulkSeo, syncPageInventory } from '@/lib/seo/api';
import { analysisInput, auditFields, documentKey, editorUrl, fingerprint, inboundLinks, normaliseKeyphrase, scoreRating } from '@/lib/seo/model';
import { defaultSeoOptions, type SeoDocument, type CachedAnalysis } from '@/lib/seo/types';
import { SeoWorkerClient } from '@/lib/seo/seoWorkerClient.js';

type HealthMetric = 'seoScore' | 'readabilityScore';
const healthLabels = { good: 'Good', ok: 'OK', bad: 'Needs work', 'missing-keyphrase': 'Needs keyphrase', unavailable: 'Unscored / stale', excluded: 'Noindex', unsupported: 'Non-English' };
const healthMetrics: HealthMetric[] = ['seoScore', 'readabilityScore'];
const healthName = (metric: HealthMetric) => metric === 'seoScore' ? 'SEO health' : 'Readability health';

const filters = [['all','All content'],['missing-keyphrase','Missing focus keyphrase'],['missing-description','Missing meta description'],['duplicate','Duplicate keyphrases'],['orphan','No internal inbound links'],['cornerstone','Cornerstone needs work'],['seo-needs-work','SEO needs work'],['readability-needs-work','Readability needs work'],['unscored','Unscored / stale']] as const;
export default function AdminSeo() {
  const queryClient = useQueryClient(); const [params,setParams] = useSearchParams();
  const documents = useQuery({ queryKey: ['seo-documents'], queryFn: getSeoDocuments });
  const settings = useQuery({ queryKey: ['seo-settings'], queryFn: getSeoSettings });
  const cache = useQuery({ queryKey: ['seo-analysis-cache'], queryFn: getAnalysisCache });
  const [search,setSearch] = useState(params.get('search') || ''); const [filter,setFilter] = useState('all'); const [kind,setKind] = useState('all');
  const [activeTab,setActiveTab] = useState('content');
  const scrollToResults = useRef(false);
  const [page,setPage] = useState(0); const [scope,setScope] = useState<'published'|'draft'>('published');
  const [dirty,setDirty] = useState<Record<string,SeoDocument>>({}); const [saving,setSaving] = useState(false); const [capturing,setCapturing] = useState(false); const [message,setMessage] = useState('');
  const [autoAnalyse,setAutoAnalyse] = useState(true);
  const [progress,setProgress] = useState<{done:number;total:number;errors:number;skipped:number}|null>(null); const [running,setRunning] = useState(false);
  const worker = useRef<SeoWorkerClient|null>(null); const cancelled = useRef(false);
  const docs = useMemo(() => documents.data || [], [documents.data]);
  const entries = useMemo(() => docs.map(doc => dirty[documentKey(doc)] || doc), [docs,dirty]);
  useEffect(() => () => { cancelled.current = true; worker.current?.dispose(); }, []);
  useEffect(() => { setPage(0); }, [search,filter,scope,kind]);
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => { if (Object.keys(dirty).length) { event.preventDefault(); event.returnValue = ''; } };
    window.addEventListener('beforeunload',warn); return () => window.removeEventListener('beforeunload',warn);
  },[dirty]);
  const inbound = useMemo(() => settings.data ? inboundLinks(docs,settings.data.settings.siteUrl) : new Map<string,number>(),[docs,settings.data]);
  const currentResults = useMemo(() => {
    const result = new Map<string,CachedAnalysis['result']>();
    if (!settings.data) return result;
    for (const doc of entries) {
      if (scope === 'published' && !doc.publishedFields) continue;
      const signature = fingerprint(analysisInput(doc,settings.data.settings,entries,scope === 'published'));
      const match = cache.data?.find(item => item.document_key === documentKey(doc) && item.scope === scope && item.fingerprint === signature);
      if (match) result.set(documentKey(doc),match.result);
    }
    return result;
  },[entries,settings.data,cache.data,scope]);
  const scoped = entries.filter(doc => scope === 'draft' || doc.published);
  const fields = (doc: SeoDocument) => auditFields(doc, scope === 'published');
  const supported = (doc: SeoDocument) => /^en(?:[_-]|$)/i.test(fields(doc).locale);
  const indexable = (doc: SeoDocument) => !fields(doc).robots.includes('noindex');
  const eligible = scoped.filter(doc => supported(doc) && indexable(doc));
  const missingKeyphrases = eligible.filter(doc => !fields(doc).focusKeyword.trim()).length;
  const seoScored = eligible.filter(doc => currentResults.get(documentKey(doc))?.seoScore != null).length;
  const seoStatus = (doc: SeoDocument) => !supported(doc) ? 'unsupported' : !indexable(doc) ? 'excluded' : !fields(doc).focusKeyword.trim() ? 'missing-keyphrase' : scoreRating(currentResults.get(documentKey(doc))?.seoScore);
  const healthStatus = (doc: SeoDocument, metric: HealthMetric) => metric === 'seoScore' ? seoStatus(doc) : !supported(doc) ? 'unsupported' : scoreRating(currentResults.get(documentKey(doc))?.readabilityScore);
  const selectedHealth = healthMetrics.flatMap(metric => Object.entries(healthLabels).map(([rating,label]) => ({ key: `health:${metric}:${rating}`, label: `${healthName(metric)}: ${label}` }))).find(item => item.key === filter);
  function showHealth(metric: HealthMetric, rating: string) {
    scrollToResults.current = true;
    setFilter(`health:${metric}:${rating}`); setSearch(''); setKind('all'); setPage(0); setActiveTab('content');
    const next = new URLSearchParams(params); next.delete('document'); next.delete('search');
    setParams(next, { replace: true });
  }
  useEffect(() => {
    if (!scrollToResults.current || activeTab !== 'content') return;
    scrollToResults.current = false;
    const results = document.getElementById('seo-bulk-editor');
    results?.scrollIntoView?.({ block: 'start' }); results?.focus({ preventScroll: true });
  }, [filter,activeTab,params]);
  const duplicateGroups = new Map<string,SeoDocument[]>();
  scoped.forEach(doc => { const keyword = normaliseKeyphrase(fields(doc).focusKeyword); if (keyword) duplicateGroups.set(keyword,[...(duplicateGroups.get(keyword)||[]),doc]); });
  const matches = (doc: SeoDocument, selected: string) => {
    const current = fields(doc); const result = currentResults.get(documentKey(doc));
    for (const metric of healthMetrics) {
      if (selected.startsWith(`health:${metric}:`)) return selected === `health:${metric}:${healthStatus(doc,metric)}`;
    }
    if (selected === 'missing-keyphrase') return supported(doc) && indexable(doc) && !current.focusKeyword.trim();
    if (selected === 'missing-description') return !current.metaDescription.trim();
    if (selected === 'duplicate') return (duplicateGroups.get(normaliseKeyphrase(current.focusKeyword))?.length || 0) > 1;
    if (selected === 'orphan') return doc.published && inbound.get(documentKey(doc)) === 0;
    if (selected === 'cornerstone') return current.seoOptions?.cornerstone && scoreRating(result?.seoScore) !== 'good';
    if (selected === 'seo-needs-work') return supported(doc) && indexable(doc) && result?.seoScore != null && result.seoScore < 80;
    if (selected === 'readability-needs-work') return result?.readabilityScore != null && result.readabilityScore < 80;
    if (selected === 'unscored') return supported(doc) && indexable(doc) && (!result || result.seoScore == null);
    return true;
  };
  const filtered = scoped.filter(doc => matches(doc,filter) && (kind === 'all' || doc.kind === kind) &&
    (!params.get('document') || documentKey(doc) === params.get('document')) &&
    (!search || [doc.title,doc.path,fields(doc).focusKeyword].join(' ').toLowerCase().includes(search.toLowerCase())));
  useEffect(() => { setPage(current => Math.min(current, Math.max(0, Math.ceil(filtered.length / 20) - 1))); }, [filtered.length]);
  const average = (key:'seoScore'|'readabilityScore') => { const values = (key === 'seoScore' ? eligible : scoped).map(doc=>currentResults.get(documentKey(doc))?.[key]).filter((value):value is number=>value != null); return values.length ? Math.round(values.reduce((a,b)=>a+b,0)/values.length) : null; };
  const edit = (doc:SeoDocument,patch:Partial<SeoDocument>) => setDirty(current => ({ ...current,[documentKey(doc)]:{...(current[documentKey(doc)]||doc),...patch} }));
  async function reload() { await Promise.all([queryClient.invalidateQueries({ queryKey:['seo-documents'] }), queryClient.invalidateQueries({queryKey:['seo-analysis-cache']}),queryClient.invalidateQueries({queryKey:['seo-blog-posts']})]); }
  async function analyseDocuments(targets: SeoDocument[], source: SeoDocument[], keepMessage = false) {
    if (!settings.data) return;
    cancelled.current = false; setRunning(true); if (!keepMessage) setMessage('');
    const client = new SeoWorkerClient({debounceMs:0}); worker.current = client;
    let errors = 0, done = 0, skipped = 0; setProgress({done,total:targets.length,errors,skipped});
    try {
      for (const doc of targets) {
        if (cancelled.current) break;
        if (!/^en(?:[_-]|$)/i.test(auditFields(doc,scope === 'published').locale)) {
          skipped++; done++; setProgress({done,total:targets.length,errors,skipped}); continue;
        }
        const input = analysisInput(doc,settings.data.settings,source,scope === 'published');
        try {
          const result = await client.analyze(input);
          if (cancelled.current) break;
          await saveAnalysisCache({document_key:documentKey(doc),scope,fingerprint:fingerprint(input),result});
          if (result.morphologyWarning) setMessage(result.morphologyWarning);
        } catch (reason) { if (cancelled.current) break; errors++; setMessage(`${doc.title}: ${reason instanceof Error ? reason.message : 'Analysis failed'}`); }
        done++; setProgress({done,total:targets.length,errors,skipped});
      }
    } finally { client.dispose(); worker.current = null; setRunning(false); await queryClient.invalidateQueries({queryKey:['seo-analysis-cache']}); }
  }
  async function saveChanges() {
    setSaving(true); setMessage('');
    try {
      const changes = Object.values(dirty);
      await saveBulkSeo(changes); setDirty({});
      setMessage('All draft changes saved. Keyphrases and analysis options apply immediately; public titles and descriptions change only when published.');
      const fresh = await getSeoDocuments(); queryClient.setQueryData(['seo-documents'],fresh);
      await queryClient.invalidateQueries({queryKey:['seo-blog-posts']});
      if (autoAnalyse && settings.data) {
        const changed = new Set(changes.map(documentKey));
        const targets = fresh.filter(doc => {
          if (scope === 'published' && !doc.publishedFields) return false;
          const previous = docs.find(old => documentKey(old) === documentKey(doc));
          return changed.has(documentKey(doc)) || !previous || fingerprint(analysisInput(previous,settings.data.settings,docs,scope === 'published')) !== fingerprint(analysisInput(doc,settings.data.settings,fresh,scope === 'published'));
        });
        await analyseDocuments(targets,fresh,true);
      }
    } catch (reason) { setMessage(reason instanceof Error ? reason.message : 'Save failed'); }
    finally { setSaving(false); }
  }
  const error = documents.error || settings.error || cache.error;
  return <SeoPortalShell pageTitle="SEO overview" pageDescription="Review published content, find pages that need attention, and prepare metadata improvements across your site.">
    <div className="mb-5 flex flex-wrap items-center gap-3">
      <Button variant="outline" disabled={saving || running || capturing} onClick={async()=>{setSaving(true);setMessage('');try{const count=await syncPageInventory();setMessage(`Imported ${count} code pages from the build inventory.`);await reload();}catch(e){setMessage(e instanceof Error?e.message:'Import failed');}finally{setSaving(false);}}}><RefreshCw size={16} className="mr-2" />Sync page inventory</Button>
      <RenderedCaptureButton onBusy={setCapturing} documents={filtered} disabled={saving||running||!!Object.keys(dirty).length} onSaved={()=>void reload()} /><Link className="text-sm font-semibold text-blue-700 underline" to="/seo/blogs">Open blog manager</Link>
      <label className="ml-auto flex items-center gap-2 text-sm">Audit scope<select className="rounded border bg-white p-2" value={scope} disabled={running || capturing} onChange={e=>setScope(e.target.value as typeof scope)}><option value="published">Published content</option><option value="draft">Working drafts</option></select></label>
    </div>
    {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-4 text-red-800">{error.message} Apply the SEO Studio database migration if the tables are missing.</p>}
    {documents.isPending && <p role="status">Loading site content…</p>}
    {!error && missingKeyphrases > 0 && <div role="status" className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
      <p className="font-semibold">SEO scores need a focus keyphrase</p>
      <p className="mt-1">{missingKeyphrases} of {eligible.length} {scope === 'published' ? 'published items' : 'drafts'} have no focus keyphrase. Readability can be scored without one. Add a target phrase in the table, save your changes, then analyse again.</p>
      <Button variant="outline" size="sm" className="mt-3" onClick={() => { setSearch(''); setKind('all'); setFilter('missing-keyphrase'); document.getElementById('seo-bulk-editor')?.scrollIntoView?.({ block: 'start' }); }}>Show missing keyphrases</Button>
    </div>}
    {!documents.isPending && !documents.error && !docs.some(doc => doc.kind === 'page') && <p className="mb-4 text-sm text-slate-600">Code pages have not been imported. Use Sync page inventory to add them to this audit.</p>}
    <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">{[
      ['Published pages / posts',String(docs.filter(doc=>doc.published).length)],['Current analyses',String(currentResults.size)],['Average SEO',average('seoScore') == null ? (missingKeyphrases === scoped.length && scoped.length > 0 ? 'Needs keyphrases' : 'Not scored') : `${average('seoScore')}/100`],['Average readability',average('readabilityScore') == null ? '—' : `${average('readabilityScore')}/100`],['Cornerstone pages',String(scoped.filter(doc=>fields(doc).seoOptions?.cornerstone).length)],
    ].map(([label,value])=><div key={label} className="rounded-xl border bg-white p-5"><p className="text-sm text-slate-500">{label}</p><p className={`mt-2 font-bold tracking-tight ${value.length > 10 ? 'text-xl' : 'text-3xl'}`}>{value}</p>{label === 'Average SEO' && <p className="mt-2 text-xs text-slate-500">{seoScored} of {eligible.length} items have an SEO score</p>}{label === 'Current analyses' && <p className="mt-2 text-xs text-slate-500">Includes readability-only results</p>}</div>)}</div>
    <div className="mb-6 grid gap-4 md:grid-cols-2">{healthMetrics.map(metric => {
      const ratings = metric === 'seoScore' ? ['good','ok','bad','missing-keyphrase','unavailable','excluded','unsupported'] as const : ['good','ok','bad','unavailable','unsupported'] as const;
      const labels = healthLabels;
      const colours = { good: 'bg-emerald-500', ok: 'bg-amber-500', bad: 'bg-red-500', 'missing-keyphrase': 'bg-amber-400', unavailable: 'bg-slate-400', excluded: 'bg-slate-300', unsupported: 'bg-slate-300' };
      return <div key={metric} className="rounded-xl border bg-white p-4"><h2 className="mb-3 text-sm font-semibold">{healthName(metric)}</h2>{ratings.map(rating => {
        const count = scoped.filter(doc => healthStatus(doc,metric) === rating).length;
        const selected = filter === `health:${metric}:${rating}`;
        return <button key={rating} type="button" aria-label={`${healthName(metric)}: ${labels[rating]} (${count})`} aria-pressed={selected} aria-controls="seo-bulk-editor" onClick={()=>showHealth(metric,rating)} className={`mt-1 flex min-h-9 w-full items-center gap-3 rounded px-2 py-2 text-left text-xs transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${selected ? 'bg-blue-50 ring-1 ring-blue-300' : ''}`}><span className="w-28 shrink-0">{labels[rating]}</span><span className="h-2 flex-1 rounded bg-slate-100" aria-hidden="true"><span className={`block h-2 rounded ${colours[rating]}`} style={{width: `${scoped.length ? count / scoped.length * 100 : 0}%`}} /></span><span>{count}</span></button>;
      })}</div>;
    })}</div>
    <Tabs value={activeTab} onValueChange={setActiveTab}><TabsList><TabsTrigger value="content">Audit & bulk editor</TabsTrigger><TabsTrigger value="settings">Site defaults</TabsTrigger><TabsTrigger value="search">Search performance</TabsTrigger></TabsList>
      <TabsContent value="content" className="space-y-4">
        <div id="seo-bulk-editor" tabIndex={-1} className="scroll-mt-4 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600">
          {selectedHealth && <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm"><p role="status">Showing {selectedHealth.label} · {filtered.length} matching {filtered.length === 1 ? 'item' : 'items'}</p><Button size="sm" variant="outline" onClick={()=>{setFilter('all');setSearch('');setKind('all');setPage(0);}}>Show all content</Button></div>}
        <div className="flex flex-wrap gap-2">{filters.map(([key,label])=><Button key={key} size="sm" variant={filter===key?'default':'outline'} onClick={()=>setFilter(key)}>{label} <span className="ml-2 opacity-70">{scoped.filter(doc=>matches(doc,key)).length}</span></Button>)}</div></div>
        {filter==='duplicate' && <div className="grid gap-2 sm:grid-cols-2">{[...duplicateGroups].filter(([,items])=>items.length>1).map(([keyword,items])=><div key={keyword} className="rounded border border-amber-200 bg-amber-50 p-3 text-sm"><strong>{keyword}</strong><ul>{items.map(doc=><li key={documentKey(doc)}><Link className="underline" to={editorUrl(doc)}>{doc.title}</Link></li>)}</ul></div>)}</div>}
        <div className="flex flex-wrap gap-3"><Input className="max-w-sm" placeholder="Search title, URL or keyphrase" aria-label="Search content" value={search} onChange={e=>setSearch(e.target.value)} /><select className="rounded border bg-white p-2 text-sm" aria-label="Content type" value={kind} onChange={e=>setKind(e.target.value)}><option value="all">Pages and posts</option><option value="page">Pages</option><option value="post">Posts</option></select>
          <Button variant="outline" disabled={running || !filtered.length || !settings.data || saving || capturing || !!Object.keys(dirty).length} onClick={()=>void analyseDocuments(filtered,entries)}><Play size={15} className="mr-2" />Analyse {filtered.length} results</Button>
          {running && <Button variant="outline" onClick={()=>{cancelled.current=true;worker.current?.dispose();void queryClient.invalidateQueries({queryKey:['seo-analysis-cache']});}}><Square size={15} className="mr-2" />Stop</Button>}
          <Button className="ml-auto" disabled={!Object.keys(dirty).length || saving || capturing || running} onClick={()=>void saveChanges()}><Save size={15} className="mr-2" />Save all changes ({Object.keys(dirty).length})</Button>
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={autoAnalyse} disabled={saving || running || capturing} onChange={e=>setAutoAnalyse(e.target.checked)} />Automatically analyse affected content after saving</label>
        <p className="text-xs text-slate-500">Published audits use the published text and metadata with your current saved keyphrases and analysis options. Editable titles and descriptions below show working drafts. Outdated analyses are excluded from averages. Code-page bodies use the last rendered capture or build inventory. Refresh rendered content after changes; feedback shows its source and date. A local capture may differ from the live website. Orphan checks count links in that content, excluding self-links.</p>
        {!!Object.keys(dirty).length && <p className="text-sm text-amber-800">Save your changes before running analysis.</p>}
        {progress && <p role="status" className="text-sm">{running?'Analysing':progress.done === progress.total ? 'Analysis complete' : 'Analysis stopped'}: {progress.done}/{progress.total} · {progress.errors} failed · {progress.skipped} skipped (English analysis only)</p>}
        <div className="overflow-x-auto rounded-xl border bg-white"><table className="w-full min-w-[1180px] text-left text-sm"><thead className="bg-slate-50 text-xs text-slate-600"><tr>{['Title / slug','SEO','Readability','Cornerstone','Focus keyphrase','SEO title','Meta description'].map(label=><th key={label} className="p-3 font-semibold">{label}</th>)}</tr></thead><tbody>{filtered.slice(page*20,(page+1)*20).map(doc=>{
          const result=currentResults.get(documentKey(doc)); const last=result || cache.data?.find(item=>item.document_key===documentKey(doc) && item.scope===scope)?.result; return <Fragment key={documentKey(doc)}><tr className={`border-t ${dirty[documentKey(doc)]?'bg-blue-50/40':''}`}><td className="max-w-64 p-3"><Link to={editorUrl(doc)} className="font-semibold text-blue-700 hover:underline">{doc.title}</Link><p className="mt-1 break-all text-xs text-slate-500">{doc.path}</p><span className="text-xs text-slate-400">{doc.kind}</span></td><td className="p-3"><SeoScore score={result?.seoScore} unavailableLabel={!supported(doc) ? "English analysis only" : !indexable(doc) ? "Noindex" : !fields(doc).focusKeyword.trim() ? "Needs keyphrase" : !result ? "Not analysed / stale" : "SEO score unavailable"} /></td><td className="p-3"><SeoScore score={result?.readabilityScore} /></td><td className="p-3"><button aria-label={`Cornerstone: ${doc.title}`} aria-pressed={!!doc.seoOptions?.cornerstone} disabled={saving || running || capturing} className="rounded p-2 hover:bg-amber-50" onClick={()=>edit(doc,{seoOptions:{...defaultSeoOptions,...doc.seoOptions,cornerstone:!doc.seoOptions?.cornerstone}})}><Star size={20} className={doc.seoOptions?.cornerstone?'fill-amber-400 text-amber-600':'text-slate-400'} /></button></td><td className="p-3"><Input disabled={saving || running || capturing} aria-label={`Focus keyphrase: ${doc.title}`} value={doc.focusKeyword} onChange={e=>edit(doc,{focusKeyword:e.target.value})} />{!!suggestKeyphrases(doc).length && <details className="mt-2"><summary className="cursor-pointer text-xs text-blue-700">Suggest keyphrase</summary><p className="my-2 text-xs text-slate-500">Based on this page’s content; search demand is unverified. Choose a phrase to review before saving.</p>{suggestKeyphrases(doc).map(phrase=><button key={phrase} type="button" disabled={saving || running || capturing} className="my-1 block rounded border bg-white p-2 text-left text-xs hover:bg-blue-50" onClick={()=>edit(doc,{focusKeyword:phrase})}>{phrase}</button>)}</details>}</td><td className="p-3"><Input disabled={saving || running || capturing} aria-label={`SEO title: ${doc.title}`} value={doc.seoTitle} onChange={e=>edit(doc,{seoTitle:e.target.value})} /></td><td className="min-w-72 p-3"><Textarea disabled={saving || running || capturing} rows={2} aria-label={`Meta description: ${doc.title}`} value={doc.metaDescription} onChange={e=>edit(doc,{metaDescription:e.target.value})} /></td></tr><tr className="border-t border-dashed"><td colSpan={7} className="px-3 py-2"><SeoAuditDetails key={`${documentKey(doc)}:${scope}:${last?.analyzedAt}:${!!result}`} doc={{...doc,...fields(doc)}} result={last} current={!!result} html={fields(doc).html} documents={docs} siteUrl={settings.data?.settings.siteUrl || "https://www.shanayasdrivingschool.com"} /></td></tr></Fragment>;
        })}</tbody></table>{!filtered.length && <p className="p-8 text-center text-slate-500">No content matches these filters.</p>}</div>
        <div className="flex items-center justify-between text-sm"><span>{filtered.length} results · Page {Math.min(page+1,Math.max(1,Math.ceil(filtered.length/20)))} of {Math.max(1,Math.ceil(filtered.length/20))}</span><div className="flex gap-2"><Button variant="outline" disabled={page===0} onClick={()=>setPage(n=>n-1)}>Previous</Button><Button variant="outline" disabled={(page+1)*20>=filtered.length} onClick={()=>setPage(n=>n+1)}>Next</Button></div></div>
      </TabsContent>
      <TabsContent value="search"><div className="rounded-xl border bg-white p-5"><h2 className="font-semibold">Google Search Console setup deferred</h2><p className="mt-2 text-sm text-slate-600">Content scores are available independently. Clicks, impressions, CTR and average search position are not imported into this dashboard yet.</p><a className="mt-3 inline-block text-sm font-semibold text-blue-700 underline" href="https://app.openseo.so/p/843bccde-ed81-4654-9120-36e3d56a1744/search-performance" target="_blank" rel="noopener noreferrer">Connect or view Search Console in OpenSEO</a><p className="mt-3 text-xs text-slate-500">Yoast scores measure content checks; they do not measure Google rankings or guarantee traffic.</p></div></TabsContent>
      <TabsContent value="settings">{settings.data && <SeoSettingsForm key={settings.data.updatedAt} initial={settings.data.settings} updatedAt={settings.data.updatedAt} onSaved={()=>void queryClient.invalidateQueries({queryKey:['seo-settings']})} />}</TabsContent>
    </Tabs><p role="status" className="mt-4 text-sm">{message}</p>
  </SeoPortalShell>;
}
