import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useLocation } from 'react-router-dom';
import { Plus, RotateCcw, Search, Smartphone, Monitor, Upload } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { SeoWorkerClient } from '@/lib/seo/seoWorkerClient.js';
import { MAX_MORPHOLOGY_BYTES, validateMorphologyData } from '@/lib/seo/morphology.js';
import { measureSeoTitle } from '@/lib/seoAnalyzer.js';
import { defaultSeoOptions, defaultSeoSettings, type SeoFields, type SeoAnalysis, type SeoMark, type SeoSettings } from '@/lib/seo/types';
import { getSeoDocuments, getSeoKeyphraseIndex, getSeoSettings, findDuplicateDocuments, saveAnalysisCache } from '@/lib/seo/api';
import { editorUrl, resolveTitle, fingerprint } from '@/lib/seo/model';
import { highlightMarks } from '@/lib/seo/markers';
import { uploadSeoBlogImage } from '@/lib/seoCrudApi';
import { slugifyBlogTitle } from '@/lib/blogAdmin';
import SeoScore from './SeoScore';
import Assessments from './SeoAssessmentList';
import SeoGuidance from './SeoGuidance';
import type { ContentCapture } from '@/lib/seo/capture';
import type { GuidanceField } from '@/lib/seo/guidance';
export type { SeoFields } from '@/lib/seo/types';

function Meter({ value, max, label }: { value: number; max: number; label: string }) {
  const colour = value > max ? 'bg-red-500' : value < max * .55 ? 'bg-amber-500' : 'bg-emerald-500';
  return <div><div className="h-1.5 overflow-hidden rounded-full bg-slate-100" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.min(value, max)}><div className={`h-full ${colour}`} style={{ width: `${Math.min(100, value / max * 100)}%` }} /></div><p className="mt-1 text-xs text-slate-500">{label}: {value}/{max}</p></div>;
}

export default function SeoPanel({ value, onChange, htmlContent, fallbackTitle, locale = 'en_CA', documentId, kind = 'post', path, slugLocked = false, loadContext = true, settings: providedSettings, onHighlight, capture, onContentNavigate, revision = '' }: {
  value: SeoFields; onChange: (patch: Partial<SeoFields>) => void; htmlContent: string; fallbackTitle: string; locale?: string;
  documentId?: string; kind?: 'post' | 'page'; path?: string; slugLocked?: boolean; loadContext?: boolean;
  capture?: ContentCapture; onContentNavigate?: () => void;
  settings?: SeoSettings; onHighlight?: (marks: SeoMark[]) => void; revision?: string;
}) {
  const id = useId();
  const location = useLocation();
  const panel = useRef<HTMLElement>(null);
  const [tab, setTab] = useState('snippet');
  const [focusField, setFocusField] = useState<GuidanceField | null>(null);
  const linkDocuments = useQuery({ queryKey: ['seo-documents'], queryFn: getSeoDocuments, enabled: loadContext && tab === 'guidance', staleTime: 30000 });
  const navigateToField = (field: GuidanceField) => {
    if (['content', 'images', 'links'].includes(field)) { onContentNavigate?.(); return; }
    if (field === 'capture') { document.querySelector<HTMLButtonElement>('[data-seo-capture]')?.click(); return; }
    setTab('snippet'); setFocusField(field);
  };
  useEffect(() => {
    if (!focusField) return;
    const frame = requestAnimationFrame(() => {
      const input = panel.current?.querySelector<HTMLElement>(`[data-seo-field="${focusField}"]`);
      input?.scrollIntoView?.({ block: 'center' }); input?.focus(); setFocusField(null);
    });
    return () => cancelAnimationFrame(frame);
  }, [focusField, tab]);
  useEffect(() => {
    const field = location.hash.replace('#seo-', '');
    if (['keyword', 'title', 'description', 'slug'].includes(field)) { setTab('snippet'); setFocusField(field as GuidanceField); }
    else if (['content', 'images', 'links', 'capture'].includes(field)) setTab('guidance');
  }, [location.hash]);
  const settingsQuery = useQuery({ queryKey: ['seo-settings'], queryFn: getSeoSettings, enabled: loadContext && !providedSettings });
  const documentsQuery = useQuery({ queryKey: ['seo-keyphrase-index'], queryFn: getSeoKeyphraseIndex, enabled: loadContext, staleTime: 30000 });
  const settings = providedSettings || settingsQuery.data?.settings || defaultSeoSettings;
  const options = useMemo(() => ({ ...defaultSeoOptions, ...value.seoOptions }), [value.seoOptions]);
  const setOptions = (patch: Partial<typeof options>) => onChange({ seoOptions: { ...options, ...patch } });
  const [analysis, setAnalysis] = useState<SeoAnalysis | null>(null);
  const [error, setError] = useState(''); const [pending, setPending] = useState(false); const [retry, setRetry] = useState(0);
  const [device, setDevice] = useState('mobile'); const [social, setSocial] = useState('og'); const [uploading, setUploading] = useState(false);
  const [active, setActive] = useState(''); const [marks, setMarks] = useState<SeoMark[]>([]);
  const [customMorphology, setCustomMorphology] = useState<{ name: string; data: unknown } | null>(null);
  const [morphologyError, setMorphologyError] = useState('');
  const client = useRef<SeoWorkerClient>();
  const title = resolveTitle(value.seoTitle, fallbackTitle, settings);
  const titleWidth = measureSeoTitle(title), descriptionWidth = measureSeoTitle(value.metaDescription, '14px Arial');
  const permalink = new URL(path || `/blog/${value.slug}/`, settings.siteUrl).href;
  const duplicates = findDuplicateDocuments(documentsQuery.data || [], value.focusKeyword, documentId ? `${kind}:${documentId}` : undefined);
  const input = JSON.stringify({ htmlContent, keyword: value.focusKeyword, synonyms: options.synonyms, title, description: value.metaDescription,
    slug: value.slug, locale, baseUrl: settings.siteUrl, permalink, titleWidth, keywordUsage: duplicates.map(doc => `${doc.kind}:${doc.id}`).sort(),
    cornerstone: options.cornerstone, inclusiveLanguage: options.inclusiveLanguage, relatedKeyphrases: options.relatedKeyphrases, keywordUsageKnown: loadContext && documentsQuery.isSuccess });
  useEffect(() => { const worker = new SeoWorkerClient({ debounceMs: 500, morphologyData: customMorphology?.data }); client.current = worker; return () => worker.dispose(); }, [customMorphology]);
  useEffect(() => {
    let current = true;
    setPending(true); setError(''); setAnalysis(null); setActive(''); setMarks([]); onHighlight?.([]);
    client.current!.analyze(JSON.parse(input)).then(result => { if (current) { setAnalysis(result); if (documentId && loadContext && documentsQuery.isSuccess && !customMorphology && !result.morphologyWarning) void saveAnalysisCache({ document_key: `${kind}:${documentId}`, scope: 'draft', fingerprint: fingerprint(JSON.parse(input)), result }).catch(() => undefined); } }).catch(reason => {
      if (current && reason.name !== 'AbortError') setError(reason.message || 'Analysis unavailable.');
    }).finally(() => { if (current) setPending(false); });
    return () => { current = false; };
  // The serialised input includes every analysis dependency, including duplicate IDs.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input, retry, customMorphology]);
  const changeHighlight = (key: string, nextMarks: SeoMark[]) => {
    const selected = active === key ? [] : nextMarks;
    setActive(active === key ? '' : key); setMarks(selected); onHighlight?.(selected);
  };
  const field = (label: string, element: React.ReactNode) => <label className="block space-y-1.5 text-sm font-semibold"><span>{label}</span>{element}</label>;
  const draftKey = documentId ? `seo-draft:${kind}:${documentId}:${revision}` : '';
  const [recovery, setRecovery] = useState<Partial<SeoFields> | null>(null);
  const lastFields = useRef('');
  const serialisedFields = JSON.stringify({ focusKeyword: value.focusKeyword, seoTitle: value.seoTitle, metaDescription: value.metaDescription,
    seoOptions: options, ogTitle: value.ogTitle, ogDescription: value.ogDescription, ogImageUrl: value.ogImageUrl,
    robots: value.robots, canonicalPath: value.canonicalPath, schemaType: value.schemaType });
  useEffect(() => {
    lastFields.current = serialisedFields;
    if (!draftKey) return;
    try { const saved = sessionStorage.getItem(draftKey); setRecovery(saved && saved !== serialisedFields ? JSON.parse(saved) : null); } catch { setRecovery(null); }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftKey]);
  useEffect(() => {
    if (!draftKey || lastFields.current === serialisedFields) return;
    const timer = setTimeout(() => { try { sessionStorage.setItem(draftKey, serialisedFields); } catch { /* Saving to the CMS remains available when browser storage is full. */ } }, 400);
    return () => clearTimeout(timer);
  }, [draftKey, serialisedFields]);
  async function upload(file?: File) {
    if (!file) return;
    setUploading(true); setError('');
    try { const result = await uploadSeoBlogImage(file, value.slug); onChange({ ogImageUrl: result.publicUrl }); }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Upload failed.'); }
    finally { setUploading(false); }
  }
  async function loadMorphology(file?: File) {
    if (!file) return;
    setMorphologyError('');
    try {
      if (file.size > MAX_MORPHOLOGY_BYTES) throw new Error('Morphology JSON must be 20 MB or smaller.');
      const data = validateMorphologyData(JSON.parse(await file.text()));
      setCustomMorphology({ name: file.name, data });
    } catch (reason) {
      setMorphologyError(reason instanceof Error ? reason.message : 'Could not read the morphology JSON.');
    }
  }
  const toggleRobot = (part: 'index' | 'follow', checked: boolean) => {
    const index = part === 'index' ? checked : !value.robots.includes('noindex');
    const follow = part === 'follow' ? checked : !value.robots.includes('nofollow');
    onChange({ robots: `${index ? 'index' : 'noindex'}, ${follow ? 'follow' : 'nofollow'}` });
  };
  return <section ref={panel} aria-label="Yoast SEO panel" className="min-w-0 space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
    <div className="flex items-center justify-between"><h2 className="flex items-center gap-2 font-bold"><Search size={18} className="text-blue-700" />SEO analysis</h2><span className="text-xs text-slate-500">Yoast 3.7</span></div>
    <div className="flex flex-wrap gap-2"><SeoScore label="SEO" score={analysis?.seoScore} unavailableLabel={value.focusKeyword.trim() ? 'Not available' : 'Needs keyphrase'} /><SeoScore label="Readability" score={analysis?.readabilityScore} /></div>
    {recovery && <div className="rounded bg-amber-50 p-3 text-xs">An unsaved SEO draft is available in this tab.<div className="mt-2 flex gap-2"><Button size="sm" onClick={() => { onChange(recovery); setRecovery(null); }}>Restore draft</Button><Button size="sm" variant="outline" onClick={() => { sessionStorage.removeItem(draftKey); setRecovery(null); }}>Dismiss</Button></div></div>}
    {field('Focus keyphrase', <Input data-seo-field="keyword" value={value.focusKeyword} maxLength={200} onChange={event => onChange({ focusKeyword: event.target.value })} />)}
    {duplicates.length > 0 && <div className="rounded-lg bg-amber-50 p-3 text-xs text-amber-950"><strong>Used on {duplicates.length} other {duplicates.length === 1 ? 'page' : 'pages'}</strong><ul className="mt-1 space-y-1">{duplicates.map(doc => <li key={doc.id}><Link className="underline" to={editorUrl(doc)}>{doc.title}</Link></li>)}</ul></div>}
    {loadContext && documentsQuery.isPending && <p className="text-xs text-slate-500">Checking keyphrase usage…</p>}
    {documentsQuery.error && <p className="text-xs text-red-700">Duplicate check unavailable: {documentsQuery.error.message}</p>}
    {field('Synonyms (comma-separated)', <Input value={options.synonyms} onChange={event => setOptions({ synonyms: event.target.value })} />)}
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={options.cornerstone} onChange={e => setOptions({ cornerstone: e.target.checked })} />Cornerstone content</label>
    <p role="status" className="text-xs text-slate-500">{pending ? 'Analysing in the background…' : analysis ? 'Analysis complete' : 'Analysis unavailable'}</p>
    {analysis && <div className="space-y-1 text-xs text-slate-600">
      <span className="inline-block rounded-full bg-slate-100 px-2.5 py-1">{analysis.morphologySource === 'custom' ? 'Morphology: Custom Yoast English Data Active' : 'Morphology: Open-Source Porter2 Stemmer Active'}</span>
      <p>Proprietary Yoast morphology: {analysis.customMorphologyStatus === 'loaded' ? 'custom data loaded' : analysis.customMorphologyStatus === 'invalid' ? 'unavailable (incompatible file)' : 'unavailable (no compatible file loaded)'}.</p>
      {analysis.morphologyWarning && <p role="status" className="text-amber-800">{analysis.morphologyWarning}</p>}
    </div>}
    <details className="text-xs text-slate-600"><summary className="cursor-pointer">Custom morphology JSON (optional)</summary>
      <p className="my-2">English Porter2 matching needs no paid files. It matches regular word forms, but does not recognize every irregular form or meaning. A compatible custom file applies only to this editor session; site-wide setup uses VITE_YOAST_MORPHOLOGY_URL.</p>
      <label className="block">Load custom morphology JSON<input type="file" accept=".json,application/json" className="mt-2 block max-w-full" onChange={event => { void loadMorphology(event.target.files?.[0]); event.target.value = ''; }} /></label>
      {customMorphology && <div className="mt-2">{customMorphology.name}<Button type="button" size="sm" variant="ghost" onClick={() => { setCustomMorphology(null); setMorphologyError(''); }}>Remove custom file</Button></div>}
      {morphologyError && <p role="alert" className="mt-2 text-red-700">{morphologyError} The current analyzer remains available.</p>}
    </details>
    {error && <div role="alert" className="rounded bg-red-50 p-3 text-sm text-red-800">{error} Saving remains available.<Button className="mt-2" variant="outline" size="sm" onClick={() => setRetry(n => n + 1)}><RotateCcw size={14} className="mr-1" />Retry</Button></div>}
    {settingsQuery.error && <p role="alert" className="text-xs text-red-700">Site defaults could not be loaded. Previews use built-in defaults.</p>}
    <Tabs value={tab} onValueChange={setTab}>
      <TabsList className="flex h-auto flex-wrap justify-start gap-1 bg-slate-100 p-1">{[['snippet','Search'],['guidance','Guidance'],['seo','SEO'],['readability','Readability'],['related','Related keyphrases'],['inclusive','Inclusive language'],['social','Social'],['advanced','Advanced']].map(([key,label]) => <TabsTrigger key={key} value={key} className="text-xs">{label}</TabsTrigger>)}</TabsList>
      <TabsContent value="snippet" className="space-y-4">
        <div className="flex gap-2"><Button size="sm" variant={device === 'mobile' ? 'secondary' : 'ghost'} aria-pressed={device === 'mobile'} onClick={() => setDevice('mobile')}><Smartphone size={14} className="mr-1" />Mobile</Button><Button size="sm" variant={device === 'desktop' ? 'secondary' : 'ghost'} aria-pressed={device === 'desktop'} onClick={() => setDevice('desktop')}><Monitor size={14} className="mr-1" />Desktop</Button></div>
        <div className="rounded-lg border p-3" style={{ maxWidth: device === 'mobile' ? 360 : 600 }} aria-label={`${device} search preview`}>
          <p className="flex items-center gap-2 text-sm">{settings.logoUrl ? <img src={settings.logoUrl} alt="" className="h-7 w-7 rounded-full object-contain" /> : <span className="grid h-7 w-7 place-items-center rounded-full bg-slate-100">S</span>}{settings.siteName}</p>
          <p className="mt-1 truncate text-xs text-slate-600">{new URL(permalink).hostname} › {new URL(permalink).pathname.split('/').filter(Boolean).join(' › ')}</p>
          <a href={permalink} target="_blank" rel="noreferrer" className="mt-2 block break-words text-xl leading-snug text-[#1a0dab]">{title || 'Page title'}</a><p className="mt-1 break-words text-sm text-slate-600">{value.metaDescription || 'Add a meta description.'}</p>
        </div>
        {field('SEO title', <Input data-seo-field="title" id={`${id}-title`} value={value.seoTitle} placeholder={settings.titleTemplate} onChange={event => onChange({ seoTitle: event.target.value })} />)}
        <div className="flex flex-wrap gap-1">{['%%title%%','%%sep%%','%%sitename%%'].map(variable => <button type="button" key={variable} className="rounded bg-blue-50 px-2 py-1 text-xs font-medium text-blue-800" onClick={() => { const input = document.getElementById(`${id}-title`) as HTMLInputElement; const start = input?.selectionStart ?? value.seoTitle.length; const end = input?.selectionEnd ?? start; onChange({ seoTitle: value.seoTitle.slice(0,start) + variable + value.seoTitle.slice(end) }); }}>{variable}</button>)}</div>
        <Meter value={titleWidth} max={600} label="Title pixels" />
        <p className="text-xs text-slate-500">Title characters: {title.length}</p>
        {field('URL slug', <Input data-seo-field="slug" value={value.slug} disabled={slugLocked} onChange={event => onChange({ slug: slugifyBlogTitle(event.target.value) })} />)}<p className="break-all text-xs text-slate-500">{permalink}</p>
        {field('Meta description', <Textarea data-seo-field="description" rows={4} value={value.metaDescription} onChange={event => onChange({ metaDescription: event.target.value })} />)}
        <Meter value={value.metaDescription.length} max={155} label="Description characters" /><Meter value={descriptionWidth} max={960} label="Description pixels" />
        <p className="text-xs text-slate-500">Preview widths are estimates. Search engines may rewrite or truncate snippets.</p>
      </TabsContent>
      <TabsContent value="guidance" className="space-y-4">
        {field('Guidance purpose', <select className="w-full rounded-md border bg-white p-2" value={options.guidanceType || 'auto'} onChange={e => setOptions({ guidanceType: e.target.value as typeof options.guidanceType })}>{[['auto','Detect automatically'],['article','Article / guide'],['service','Service / location'],['home','Homepage'],['profile','Author / profile'],['utility','Contact / policy / utility']].map(([key,label]) => <option key={key} value={key}>{label}</option>)}</select>)}
        <SeoGuidance doc={{ ...value, id: documentId, kind, path: path || `/blog/${value.slug}/`, title: fallbackTitle, html: htmlContent, locale, capture }} result={analysis || undefined} documents={linkDocuments.data || []} siteUrl={settings.siteUrl} linksLoading={loadContext && linkDocuments.isPending} linksError={!!linkDocuments.error} onEdit={navigateToField} onHighlight={changeHighlight} />
      </TabsContent>
      <TabsContent value="seo"><Assessments results={analysis?.seoResults || []} active={active} onHighlight={changeHighlight} /></TabsContent>
      <TabsContent value="readability"><Assessments results={analysis?.readabilityResults || []} active={active} onHighlight={changeHighlight} /></TabsContent>
      <TabsContent value="related" className="space-y-4">{options.relatedKeyphrases.map((related,index) => <div key={related.id} className="space-y-2 rounded-lg border p-3">
        <div className="flex items-center justify-between"><span className="text-sm font-semibold">Keyphrase {index+1}</span><SeoScore score={analysis?.related[related.id]?.score} /></div>
        {field('Related keyphrase', <Input value={related.keyword} onChange={e => setOptions({ relatedKeyphrases: options.relatedKeyphrases.map(item => item.id === related.id ? { ...item, keyword: e.target.value } : item) })} />)}
        {field('Related synonyms', <Input value={related.synonyms} onChange={e => setOptions({ relatedKeyphrases: options.relatedKeyphrases.map(item => item.id === related.id ? { ...item, synonyms: e.target.value } : item) })} />)}
        <Button variant="ghost" size="sm" onClick={() => setOptions({ relatedKeyphrases: options.relatedKeyphrases.filter(item => item.id !== related.id) })}>Remove keyphrase</Button>
        <Assessments results={analysis?.related[related.id]?.results || []} active={active.replace(`${related.id}:`, '')} onHighlight={(key, marks) => changeHighlight(`${related.id}:${key}`,marks)} />
      </div>)}<Button variant="outline" onClick={() => setOptions({ relatedKeyphrases: [...options.relatedKeyphrases, { id: crypto.randomUUID(), keyword: '', synonyms: '' }] })}><Plus size={16} className="mr-1" />Add related keyphrase</Button></TabsContent>
      <TabsContent value="inclusive" className="space-y-3"><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={options.inclusiveLanguage} onChange={e => setOptions({ inclusiveLanguage: e.target.checked })} />Enable English inclusive-language analysis</label>{options.inclusiveLanguage && <><SeoScore score={analysis?.inclusiveScore} /><Assessments results={analysis?.inclusiveResults || []} active={active} onHighlight={changeHighlight} /></>}</TabsContent>
      <TabsContent value="social" className="space-y-4">
        {field('Social title', <Input value={value.ogTitle} placeholder={title} onChange={e => onChange({ ogTitle: e.target.value })} />)}
        {field('Social description', <Textarea value={value.ogDescription} placeholder={value.metaDescription} onChange={e => onChange({ ogDescription: e.target.value })} />)}
        {field('Social image URL', <Input type="url" value={value.ogImageUrl} placeholder={settings.defaultOgImage} onChange={e => onChange({ ogImageUrl: e.target.value })} />)}
        <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold"><Upload size={16} />{uploading ? 'Uploading…' : 'Upload social image'}<input type="file" className="sr-only" accept="image/jpeg,image/png,image/webp,image/avif" disabled={uploading || !loadContext} onChange={e => { void upload(e.target.files?.[0]); e.target.value = ''; }} /></label>
        <div className="flex gap-1"><Button size="sm" variant="outline" onClick={() => setSocial('og')} aria-pressed={social === 'og'}>Facebook / LinkedIn</Button><Button size="sm" variant="outline" onClick={() => setSocial('x')} aria-pressed={social === 'x'}>X / Twitter</Button></div>
        <div className={`overflow-hidden border ${social === 'x' ? 'rounded-2xl' : 'rounded'}`} aria-label={`${social} social preview`}>
          {(value.ogImageUrl || settings.defaultOgImage) && <img src={value.ogImageUrl || settings.defaultOgImage} alt="Social card preview" className="aspect-[1.91] w-full object-cover" />}
          <div className="bg-slate-50 p-3"><p className="text-xs uppercase text-slate-500">{new URL(settings.siteUrl).hostname}</p><p className="mt-1 font-semibold">{value.ogTitle || title}</p><p className="mt-1 line-clamp-2 text-sm text-slate-600">{value.ogDescription || value.metaDescription}</p></div>
        </div>
      </TabsContent>
      <TabsContent value="advanced" className="space-y-4">
        {field('Page type', <select className="w-full rounded-md border bg-white p-2" value={options.pageType} onChange={e => setOptions({ pageType: e.target.value as typeof options.pageType })}>{['WebPage','ItemPage','FAQPage','AboutPage','ContactPage'].map(type => <option key={type}>{type}</option>)}</select>)}
        {field('Article type', <select className="w-full rounded-md border bg-white p-2" value={value.schemaType} onChange={e => onChange({ schemaType: e.target.value as SeoFields['schemaType'] })}>{['Article','BlogPosting','NewsArticle','TechArticle'].map(type => <option key={type}>{type}</option>)}</select>)}
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!value.robots.includes('noindex')} onChange={e => toggleRobot('index',e.target.checked)} />Allow search engines to show this page?</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!value.robots.includes('nofollow')} onChange={e => toggleRobot('follow',e.target.checked)} />Should search engines follow links?</label>
        {field('Canonical URL override', <Input value={value.canonicalPath} placeholder={permalink} onChange={e => onChange({ canonicalPath: e.target.value })} />)}
      </TabsContent>
    </Tabs>
    {active && !onHighlight && <div className="max-h-96 overflow-auto rounded border p-3"><p className="mb-2 text-xs font-semibold">Highlighted article preview</p><div className="prose prose-sm [&_.yoast-text-mark]:bg-yellow-200 [&_mark]:bg-yellow-200" dangerouslySetInnerHTML={{ __html: highlightMarks(htmlContent, marks) }} /></div>}
    <p className="text-xs text-slate-500">Save the draft to persist all fields to the CMS. SEO scores are writing guidance, not factual review or ranking predictions.</p>
  </section>;
}
