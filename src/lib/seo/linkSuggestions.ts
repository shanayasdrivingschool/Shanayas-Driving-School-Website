import stem from 'wink-porter2-stemmer';
import type { SeoDocument } from './types';
import { documentKey } from './model';
const stop=new Set(`a an the and or for to of in on at with from by is are be your our you we this that how what can do bc www https com
about above after again against all am any as because been before being below between both but cannot could did does doing down during each few further had has have having he her here hers herself him himself his i if into it its itself just me more most my myself no nor not now off once only other ought ours ourselves out over own same she should so some such than their theirs them themselves then there these they those through too under until up very was were when where which while who whom why will would with us must may might also however whether whichever whenever whatever always already still get gets give given says said see says use used using need needs includes including include
january february march april may june july august september october november december jan feb mar apr jun jul aug sep sept oct nov dec
current currently updated checked reviewed published modified date year years month months day days information source sources apply applies applicable`.split(/\s+/));
const text=(html:string)=>new DOMParser().parseFromString(html,'text/html').body.textContent||'';
const tokens=(value:string)=>{ const words: string[] = value.toLowerCase().match(/\p{L}+/gu) || []; return new Set(words.filter(t=>t.length>2&&!stop.has(t)).map(t=>stem(t))); };
const pathKey=(path:string)=>path.replace(/\/+$/,'')||'/';
export type LinkSuggestion={key:string;title:string;href:string;anchor:string;excerpt:string;terms:string[];cornerstone:boolean};
export function suggestInternalLinks(source: Pick<SeoDocument,'id'|'kind'|'path'|'html'|'title'|'focusKeyword'|'locale'>, docs:SeoDocument[], siteUrl:string, limit=5):LinkSuggestion[]{
  if(typeof DOMParser==='undefined'||!/^en(?:[_-]|$)/i.test(source.locale))return [];
  const origin=new URL(siteUrl).origin;const normalize=(href:string,basePath=source.path)=>{try{const u=new URL(href,new URL(basePath,origin));return u.origin===origin?pathKey(u.pathname):null;}catch{return null;}};
  const sourceDom=new DOMParser().parseFromString(source.html,'text/html');
  const linked=new Set(Array.from(sourceDom.querySelectorAll('a[href]')).map(a=>normalize(a.getAttribute('href')!)).filter(Boolean));
  linked.add(pathKey(source.path));
  const corpus=docs.filter(d=>d.publishedFields && !d.publishedFields.robots.includes('noindex') && /^en(?:[_-]|$)/i.test(d.publishedFields.locale)).filter(d=>{
    const canonical=d.publishedFields!.canonicalPath;
    return !canonical || normalize(canonical,d.path)===pathKey(d.path);
  }).map(d=>({doc:d,terms:tokens(`${d.publishedFields!.title} ${d.focusKeyword} ${text(d.publishedFields!.html)}`),topic:tokens(`${d.publishedFields!.title} ${d.focusKeyword}`)}));
  const frequency=new Map<string,number>();corpus.forEach(c=>c.terms.forEach(t=>frequency.set(t,(frequency.get(t)||0)+1)));
  const sourceTerms=tokens(`${source.title} ${source.focusKeyword} ${text(source.html)}`);
  const sourceTopic=tokens(`${source.title} ${source.focusKeyword}`);
  const paragraphs=Array.from(sourceDom.querySelectorAll('p,li')).map(n=>n.textContent?.trim()||'').filter(Boolean);
  const seen=new Set<string>();
  return corpus.flatMap(({doc,terms,topic})=>{
    const path=pathKey(doc.path);if(documentKey(doc)===documentKey(source)||linked.has(path)||seen.has(path))return [];seen.add(path);
    const shared=[...topic].filter(t=>sourceTerms.has(t) && (corpus.length<5 || (frequency.get(t)||0)/corpus.length<.65));
    if(shared.length<2)return [];
    const weight=(t:string)=>Math.log(1+corpus.length/(frequency.get(t)||1));
    const score=shared.reduce((sum,t)=>sum+weight(t)*(sourceTopic.has(t)?3:1),0)+(doc.seoOptions?.cornerstone?1:0);
    const placement=paragraphs.map(p=>({p,n:[...tokens(p)].filter(t=>terms.has(t)&&shared.includes(t)).length})).sort((a,b)=>b.n-a.n)[0];
    if(!placement || placement.n<2)return [];
    const excerpt=placement.p;
    const phrase=doc.focusKeyword.trim();const at=phrase?excerpt.toLowerCase().indexOf(phrase.toLowerCase()):-1;
    return [{key:documentKey(doc),title:doc.publishedFields!.title,href:new URL(doc.path,origin).href,anchor:at>=0?excerpt.slice(at,at+phrase.length):doc.publishedFields!.title,excerpt:excerpt.slice(0,240),terms:shared,cornerstone:!!doc.seoOptions?.cornerstone,score}];
  }).sort((a,b)=>b.score-a.score||a.href.localeCompare(b.href)).slice(0,limit).map(item=>({key:item.key,title:item.title,href:item.href,anchor:item.anchor,excerpt:item.excerpt,terms:item.terms,cornerstone:item.cornerstone}));
}
