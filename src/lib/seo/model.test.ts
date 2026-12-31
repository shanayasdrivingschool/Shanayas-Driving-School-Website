import { describe,it,expect,vi } from 'vitest';
import { analysisInput, fingerprint, inboundLinks, normaliseKeyphrase, resolveTitle, scoreRating } from './model';
import { defaultSeoSettings, defaultSeoOptions, type SeoDocument } from './types';
const doc=(id:string,path:string,html=''):SeoDocument=>({id,kind:'page',path,title:id,html,locale:'en_CA',updatedAt:'now',published:true,focusKeyword:'',seoTitle:'',metaDescription:'',slug:id,canonicalPath:'',robots:'index, follow',ogTitle:'',ogDescription:'',ogImageUrl:'',schemaType:'Article',publishedFields:{html,title:id,locale:'en_CA',focusKeyword:'',seoTitle:'',metaDescription:'',slug:id,canonicalPath:'',robots:'index, follow',ogTitle:'',ogDescription:'',ogImageUrl:'',schemaType:'Article'}});
describe('SEO audit identity and links',()=>{
  it('counts each distinct referring page once and ignores self/external links',()=>{
    const a=doc('a','/a/','<a href="/b">B</a><a href="/b/#part">B</a><a href="/a/">Self</a><a href="https://elsewhere.test/c">External</a>');
    const b=doc('b','/b/','<a href="../c/?q=1">Relative C</a>'); const c=doc('c','/c/');
    expect([...inboundLinks([a,b,c],'https://example.com')]).toEqual([['page:a',0],['page:b',1],['page:c',1]]);
  });
  it('normalizes phrases without collapsing distinct words and resolves only known variables',()=>{
    expect(normaliseKeyphrase('  DRIVING   lessons ')).toBe('driving lessons');
    expect(resolveTitle('%%title%% %%sep%% %%sitename%%','Example',defaultSeoSettings)).toBe("Example | Shanaya's Driving School");
    expect([null,0,49,50,79,80,100].map(scoreRating)).toEqual(['unavailable','bad','bad','ok','ok','good','good']);
  });
  it('invalidates cached scores after content, mode, settings or duplicate context changes',()=>{
    vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockReturnValue({measureText:()=>({width:80})} as never);
    const a=doc('a','/a/');a.focusKeyword='driving';const b=doc('b','/b/');b.focusKeyword='Driving';
    const input=analysisInput(a,defaultSeoSettings,[a,b]);expect(input.keywordUsage).toEqual(['page:b']);
    const original=fingerprint(input);
    expect(fingerprint({...input,titleWidth:81})).toBe(original);
    for(const patch of [{htmlContent:'new'},{cornerstone:true},{keywordUsage:[]},{title:'New title'}])expect(fingerprint({...input,...patch})).not.toBe(original);
    vi.restoreAllMocks();
  });
  it('analyses published copy using saved private keyphrases without requiring republication',()=>{
    vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockReturnValue({measureText:()=>({width:80})} as never);
    const a=doc('a','/a/','<p>Published text</p>'), b=doc('b','/b/');
    const original=fingerprint(analysisInput(a,defaultSeoSettings,[a,b],true));
    a.focusKeyword='running'; a.seoOptions={...defaultSeoOptions,synonyms:'jogging',cornerstone:true};
    a.html='<p>Unsaved public draft</p>';a.seoTitle='Draft title';a.metaDescription='Draft description';
    a.publishedFields!.seoTitle='Published title';a.publishedFields!.metaDescription='Published description';
    b.focusKeyword='Running';
    const input=analysisInput(a,defaultSeoSettings,[a,b],true);
    expect(input).toMatchObject({keyword:'running',synonyms:'jogging',cornerstone:true,keywordUsage:['page:b'],htmlContent:'<p>Published text</p>',title:'Published title',description:'Published description'});
    expect(fingerprint(input)).not.toBe(original);
    expect(a.publishedFields!.focusKeyword).toBe('');
    b.publishedFields=null;b.published=false;
    expect(analysisInput(a,defaultSeoSettings,[a,b],true).keywordUsage).toEqual([]);
    vi.restoreAllMocks();
  });
});
