import {render,screen,fireEvent,waitFor,within} from '@testing-library/react';
import {QueryClient,QueryClientProvider} from '@tanstack/react-query';
import {MemoryRouter} from 'react-router-dom';
import {describe,it,expect,vi,beforeEach,afterEach} from 'vitest';
import AdminSeo from './AdminSeo';
import {defaultSeoSettings,defaultSeoOptions,type SeoDocument,type SeoAnalysis} from '@/lib/seo/types';
import {analysisInput,fingerprint} from '@/lib/seo/model';
import {SeoWorkerClient} from '@/lib/seo/seoWorkerClient.js';
const mocks=vi.hoisted(()=>({documents:vi.fn(),settings:vi.fn(),cache:vi.fn(),save:vi.fn(),saveCache:vi.fn()}));
vi.mock('@/lib/seo/api',()=>({getSeoDocuments:mocks.documents,getSeoSettings:mocks.settings,getAnalysisCache:mocks.cache,saveBulkSeo:mocks.save,syncPageInventory:vi.fn(),saveAnalysisCache:mocks.saveCache}));
vi.mock('@/components/seo/SeoPortalShell',()=>({default:({children}:{children:React.ReactNode})=><main>{children}</main>}));
const make=(id:string,keyword:string):SeoDocument=>{const fields={focusKeyword:keyword,seoTitle:id,metaDescription:'Description',slug:id,canonicalPath:'',robots:'index, follow' as const,ogTitle:'',ogDescription:'',ogImageUrl:'',schemaType:'Article' as const,seoOptions:{...defaultSeoOptions}};return {...fields,id,kind:'post',title:`Post ${id}`,path:`/blog/${id}/`,html:'<p>Text</p>',locale:'en_CA',updatedAt:'2026-12-30',published:true,publishedFields:{...fields,title:`Post ${id}`,html:'<p>Text</p>',locale:'en_CA'}};};
beforeEach(()=>{vi.clearAllMocks();mocks.documents.mockResolvedValue([make('a','same'),make('b','same'),make('c','')]);mocks.settings.mockResolvedValue({settings:defaultSeoSettings,updatedAt:'now'});mocks.cache.mockResolvedValue([]);mocks.save.mockResolvedValue(undefined);vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockReturnValue({measureText:()=>({width:200})} as never);});
afterEach(()=>vi.restoreAllMocks());
const show=(initialEntry='/')=>render(<QueryClientProvider client={new QueryClient({defaultOptions:{queries:{retry:false}}})}><MemoryRouter initialEntries={[initialEntry]}><AdminSeo /></MemoryRouter></QueryClientProvider>);
describe('site-wide SEO workflows',()=>{
  it('filters missing keyphrases and groups duplicate published keyphrases',async()=>{
    show();await screen.findByRole('link',{name:'Post a'});
    fireEvent.click(screen.getByRole('button',{name:/Missing focus keyphrase/}));expect(screen.queryByRole('link',{name:'Post a'})).not.toBeInTheDocument();expect(screen.getByRole('link',{name:'Post c'})).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button',{name:/Duplicate keyphrases/}));expect(screen.getByText('same')).toBeInTheDocument();expect(screen.queryByRole('link',{name:'Post c'})).not.toBeInTheDocument();
  });
  it('saves only changed draft records and retains expected revisions',async()=>{
    show();await screen.findByLabelText('Focus keyphrase: Post a');
    fireEvent.change(screen.getByLabelText('Focus keyphrase: Post a'),{target:{value:'new keyphrase'}});
    fireEvent.click(screen.getByRole('button',{name:/Save all changes \(1\)/}));
    await waitFor(()=>expect(mocks.save).toHaveBeenCalledWith([expect.objectContaining({id:'a',focusKeyword:'new keyphrase',updatedAt:'2026-12-30'})]));
    await screen.findByText(/All draft changes saved/);
  });
  it('audits orphaned pages, missing descriptions and unhealthy cornerstone content',async()=>{
    const a=make('a','alpha'), b=make('b','beta'), c=make('c','gamma');
    a.publishedFields!.html='<p><a href="/blog/b/">B</a></p>';
    c.publishedFields!.metaDescription='';
    c.seoOptions={...defaultSeoOptions,cornerstone:true};
    mocks.documents.mockResolvedValue([a,b,c]);
    show();await screen.findByRole('link',{name:'Post a'});
    fireEvent.click(screen.getByRole('button',{name:/No internal inbound links/}));
    expect(screen.queryByRole('link',{name:'Post b'})).not.toBeInTheDocument();
    expect(screen.getByRole('link',{name:'Post a'})).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button',{name:/Missing meta description/}));
    expect(screen.getByRole('link',{name:'Post c'})).toBeInTheDocument();
    expect(screen.queryByRole('link',{name:'Post a'})).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button',{name:/Cornerstone needs work/}));
    expect(screen.getByRole('link',{name:'Post c'})).toBeInTheDocument();
    expect(screen.queryByRole('link',{name:'Post b'})).not.toBeInTheDocument();
  });
  it('excludes stale cached scores from averages and uses published scope',async()=>{
    const docs=[make('a','alpha'),make('b','beta')];
    mocks.documents.mockResolvedValue(docs);
    mocks.cache.mockResolvedValue(docs.map((doc,index)=>({document_key:`post:${doc.id}`,scope:'published',fingerprint:index?'old-analysis':fingerprint(analysisInput(doc,defaultSeoSettings,docs,true)),result:{seoScore:index?10:90,readabilityScore:index?10:80}})));
    show();await screen.findByText('90/100');
    expect(screen.getByText('80/100')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button',{name:/^Unscored \/ stale/}));
    expect(screen.queryByRole('link',{name:'Post a'})).not.toBeInTheDocument();
    expect(screen.getByRole('link',{name:'Post b'})).toBeInTheDocument();
  });
  it('retains edited values when optimistic bulk saving fails',async()=>{
    mocks.save.mockRejectedValue(new Error('Content changed in another session.'));
    show();await screen.findByLabelText('Focus keyphrase: Post a');
    fireEvent.change(screen.getByLabelText('Focus keyphrase: Post a'),{target:{value:'unsaved work'}});
    fireEvent.click(screen.getByRole('button',{name:/Save all changes \(1\)/}));
    await screen.findByText('Content changed in another session.');
    expect(screen.getByLabelText('Focus keyphrase: Post a')).toHaveValue('unsaved work');
    expect(screen.getByRole('button',{name:/Save all changes \(1\)/})).toBeEnabled();
  });
  it('explains 19 completed readability-only analyses instead of labelling them stale',async()=>{
    const docs=Array.from({length:19},(_,index)=>make(String(index),''));
    mocks.documents.mockResolvedValue(docs);
    mocks.cache.mockResolvedValue(docs.map(doc=>({document_key:`post:${doc.id}`,scope:'published',fingerprint:fingerprint(analysisInput(doc,defaultSeoSettings,docs,true)),result:{seoScore:null,readabilityScore:87}})));
    show();await screen.findByText('87/100');
    expect(screen.getByText('Needs keyphrases')).toBeInTheDocument();
    expect(screen.getByText('0 of 19 items have an SEO score')).toBeInTheDocument();
    expect(screen.getByText(/19 of 19 published items have no focus keyphrase/)).toBeInTheDocument();
    const health=screen.getByRole('heading',{name:'SEO health'}).parentElement!;
    expect(within(health).getByText('Needs keyphrase').parentElement).toHaveTextContent('19');
    expect(within(health).getByText('Unscored / stale').parentElement).toHaveTextContent('0');
    expect(screen.getByText(/Code pages have not been imported/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button',{name:'Show missing keyphrases'}));
    expect(screen.getByLabelText('Focus keyphrase: Post 0')).toBeInTheDocument();
  });
  it('uses saved keyphrases against published content and requires saving edits before analysis',async()=>{
    const doc=make('a','');doc.focusKeyword='running';doc.html='<p>Draft</p>';doc.publishedFields!.html='<p>Published</p>';
    mocks.documents.mockResolvedValue([doc]);
    const result:SeoAnalysis={seoScore:70,readabilityScore:90,inclusiveScore:null,seoResults:[],readabilityResults:[],inclusiveResults:[],related:{},morphology:true,morphologySource:'porter2',customMorphologyStatus:'unavailable',morphologyWarning:'',engineVersion:'3.7.0',analyzedAt:'2026-12-30T00:00:00Z'};
    const analyze=vi.spyOn(SeoWorkerClient.prototype,'analyze').mockResolvedValue(result);
    show();await screen.findByLabelText('Focus keyphrase: Post a');
    fireEvent.click(screen.getByRole('button',{name:'Analyse 1 results'}));
    await waitFor(()=>expect(mocks.saveCache).toHaveBeenCalledWith(expect.objectContaining({document_key:'post:a',scope:'published',result})));
    expect(analyze).toHaveBeenCalledWith(expect.objectContaining({keyword:'running',htmlContent:'<p>Published</p>'}));
    await waitFor(()=>expect(screen.getByRole('button',{name:'Analyse 1 results'})).toBeEnabled());
    fireEvent.change(screen.getByLabelText('Focus keyphrase: Post a'),{target:{value:'walking'}});
    expect(screen.getByRole('button',{name:'Analyse 1 results'})).toBeDisabled();
    expect(screen.getByText('Save your changes before running analysis.')).toBeInTheDocument();
  });
});

describe('dashboard feedback and refresh',()=>{
  const result:SeoAnalysis={seoScore:70,readabilityScore:90,inclusiveScore:null,seoResults:[{id:'intro',score:3,rating:'bad',text:'<strong>Introduction:</strong> Explain the topic.<script>bad()</script>',marks:[{original:'Text',marked:'<yoastmark>Text</yoastmark>'}]}],readabilityResults:[],inclusiveResults:[],related:{},morphology:true,morphologySource:'porter2',customMorphologyStatus:'unavailable',morphologyWarning:'',engineVersion:'3.7.0',analyzedAt:'2026-12-30T12:00:00Z'};
  it('reanalyzes fresh saved content and other pages affected by changed duplicate phrases',async()=>{
    const before=[make('a','same'),make('b','same')];
    const fresh=[{...before[0],focusKeyword:'new topic',updatedAt:'new revision'},before[1]];
    mocks.documents.mockResolvedValueOnce(before).mockResolvedValue(fresh);
    const analyze=vi.spyOn(SeoWorkerClient.prototype,'analyze').mockResolvedValue(result);
    show();await screen.findByLabelText('Focus keyphrase: Post a');
    fireEvent.change(screen.getByLabelText('Focus keyphrase: Post a'),{target:{value:'new topic'}});
    fireEvent.click(screen.getByRole('button',{name:/Save all changes/}));
    await waitFor(()=>expect(mocks.saveCache).toHaveBeenCalledTimes(2));
    expect(analyze).toHaveBeenCalledWith(expect.objectContaining({keyword:'new topic',keywordUsage:[]}));
    expect(analyze).toHaveBeenCalledWith(expect.objectContaining({keyword:'same',keywordUsage:[]}));
    expect(screen.getByLabelText('Focus keyphrase: Post a')).toHaveValue('new topic');
  });
  it('shows sanitized categorized feedback, timestamps and preview-only highlights',async()=>{
    const doc=make('a','topic');mocks.documents.mockResolvedValue([doc]);
    mocks.cache.mockResolvedValue([{document_key:'post:a',scope:'published',fingerprint:fingerprint(analysisInput(doc,defaultSeoSettings,[doc],true)),result}]);
    show();await screen.findByText(/Last analysed:/);
    const feedback=screen.getByText('View feedback').closest('details')!;fireEvent.click(within(feedback).getByText('View feedback'));
    expect(within(feedback).getByText('Problems')).toBeInTheDocument();
    expect(feedback.querySelector('script')).toBeNull();
    fireEvent.click(within(feedback).getByRole('button',{name:'Highlight intro'}));
    expect(feedback.querySelector('mark')?.textContent).toBe('Text');
    expect(doc.html).toBe('<p>Text</p>');
    expect(mocks.save).not.toHaveBeenCalled();
  });
  it('offers reviewable suggestions without automatically saving a choice',async()=>{
    const doc=make('a','');doc.title='Winter driving course';mocks.documents.mockResolvedValue([doc]);
    show();await screen.findByLabelText('Focus keyphrase: Winter driving course');
    fireEvent.click(screen.getByText('Suggest keyphrase'));
    fireEvent.click(screen.getByRole('button',{name:'Winter driving course'}));
    expect(screen.getByLabelText('Focus keyphrase: Winter driving course')).toHaveValue('Winter driving course');
    expect(mocks.save).not.toHaveBeenCalled();
    expect(screen.getByRole('button',{name:/Save all changes \(1\)/})).toBeEnabled();
  });
  it('skips non-English pages explicitly rather than reporting analyzer failures',async()=>{
    const doc=make('a','');doc.locale='fr_CA';doc.publishedFields!.locale='fr_CA';mocks.documents.mockResolvedValue([doc]);
    const analyze=vi.spyOn(SeoWorkerClient.prototype,'analyze').mockResolvedValue(result);
    show();await screen.findByText('English analysis only');
    fireEvent.click(screen.getByRole('button',{name:'Analyse 1 results'}));
    await screen.findByText(/0 failed · 1 skipped/);
    expect(analyze).not.toHaveBeenCalled();
    expect(screen.queryByText('SEO scores need a focus keyphrase')).not.toBeInTheDocument();
  });
});


describe('clickable health categories',()=>{
  const fixtures=()=>{
    const docs=['good','ok','bad','missing','stale','noindex','french'].map(id=>make(id,id==='missing'?'':id));
    docs[5].robots='noindex, follow';docs[5].publishedFields!.robots='noindex, follow';
    docs[6].kind='page';docs[6].locale='fr_CA';docs[6].publishedFields!.locale='fr_CA';
    const seo=[90,70,40,null,90,90,90], readability=[40,60,90,90,90,90,90];
    mocks.documents.mockResolvedValue(docs);
    mocks.cache.mockResolvedValue(docs.map((doc,i)=>({document_key:`${doc.kind}:${doc.id}`,scope:'published',fingerprint:doc.id==='stale'?'outdated':fingerprint(analysisInput(doc,defaultSeoSettings,docs,true)),result:{seoScore:seo[i],readabilityScore:readability[i]}})));
    return docs;
  };
  it.each([
    ['SEO health','Good',['good']],['SEO health','OK',['ok']],['SEO health','Needs work',['bad']],
    ['SEO health','Needs keyphrase',['missing']],['SEO health','Unscored / stale',['stale']],
    ['SEO health','Noindex',['noindex']],['SEO health','Non-English',['french']],
    ['Readability health','Good',['bad','missing','noindex']],['Readability health','OK',['ok']],
    ['Readability health','Needs work',['good']],['Readability health','Unscored / stale',['stale']],
    ['Readability health','Non-English',['french']],
  ])('opens exactly the items counted in %s: %s',async(metric,label,ids)=>{
    const docs=fixtures();show();
    const button=await screen.findByRole('button',{name:`${metric}: ${label} (${ids.length})`});
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-pressed','true');
    const table=screen.getByRole('table');
    for(const doc of docs){
      if(ids.includes(doc.id))expect(within(table).getByRole('link',{name:doc.title})).toBeInTheDocument();
      else expect(within(table).queryByRole('link',{name:doc.title})).not.toBeInTheDocument();
    }
    expect(screen.getByText(`Showing ${metric}: ${label} · ${ids.length} matching ${ids.length===1?'item':'items'}`)).toBeInTheDocument();
    expect(document.getElementById('seo-bulk-editor')).toHaveFocus();
  });
  it('clears conflicting search, content-type and document restrictions and opens the content tab',async()=>{
    fixtures();show('/admin/seo?document=post:good&search=Post%20good');
    await screen.findByRole('button',{name:'SEO health: Non-English (1)'});
    fireEvent.change(screen.getByLabelText('Content type'),{target:{value:'post'}});
    fireEvent.keyDown(screen.getByRole('tab',{name:'Search performance'}),{key:'Enter'});
    expect(screen.getByRole('tab',{name:'Search performance'})).toHaveAttribute('aria-selected','true');
    fireEvent.click(screen.getByRole('button',{name:'SEO health: Non-English (1)'}));
    expect(screen.getByRole('tab',{name:'Audit & bulk editor'})).toHaveAttribute('aria-selected','true');
    expect(screen.getByLabelText('Search content')).toHaveValue('');
    expect(screen.getByLabelText('Content type')).toHaveValue('all');
    expect(screen.getByRole('link',{name:'Post french'})).toBeInTheDocument();
    expect(screen.queryByRole('link',{name:'Post good'})).not.toBeInTheDocument();
  });
  it('supports empty categories and restores all items without discarding draft edits',async()=>{
    mocks.documents.mockResolvedValue([make('a','original')]);show();
    await screen.findByLabelText('Focus keyphrase: Post a');
    fireEvent.change(screen.getByLabelText('Focus keyphrase: Post a'),{target:{value:'unsaved phrase'}});
    fireEvent.click(screen.getByRole('button',{name:'SEO health: Non-English (0)'}));
    expect(screen.getByText('No content matches these filters.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button',{name:'Show all content'}));
    expect(screen.getByLabelText('Focus keyphrase: Post a')).toHaveValue('unsaved phrase');
    expect(screen.getByRole('button',{name:'Save all changes (1)'})).toBeEnabled();
    expect(mocks.save).not.toHaveBeenCalled();
  });
});
