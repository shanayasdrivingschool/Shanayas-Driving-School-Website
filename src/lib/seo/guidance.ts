import type { SeoAnalysis, SeoDocument, SeoFields, SeoMark } from './types';
export type GuidanceField = 'keyword' | 'title' | 'description' | 'slug' | 'content' | 'images' | 'links' | 'capture';
export type GuidanceContext = SeoFields & Pick<SeoDocument,'kind'|'path'|'title'|'html'|'locale'|'capture'>;
export type GuidanceItem = { id: string; title: string; priority: 'high'|'medium'|'low'; reason: string; action: string; evidence: string; field: GuidanceField; marks: SeoMark[]; contextual: boolean };
export type GuidanceType = 'article'|'service'|'home'|'profile'|'utility';
export function guidanceType(doc: GuidanceContext): GuidanceType {
  if(doc.seoOptions?.guidanceType && doc.seoOptions.guidanceType !== 'auto')return doc.seoOptions.guidanceType;
  if(doc.kind==='post')return 'article';
  if(doc.path==='/')return 'home';
  if(doc.path.startsWith('/authors/') || doc.seoOptions?.pageType==='AboutPage')return 'profile';
  if(/^\/(courses|packages|extras|driving-lessons|driving-instructor|road-test|locations|pricing|nervous-driver|intensive-driving|multilingual-driving-lessons|lp)/.test(doc.path) || doc.seoOptions?.pageType==='ItemPage')return 'service';
  if(/^\/(policies|contact|apply|faq)(\/|$)/.test(doc.path) || ['ContactPage','FAQPage'].includes(doc.seoOptions?.pageType || ''))return 'utility';
  return 'article';
}
const plain = (text: string) => typeof DOMParser === 'undefined' ? text.replace(/<[^>]+>/g,'') : new DOMParser().parseFromString(text,'text/html').body.textContent || '';
const excerpt = (text: string) => text.replace(/\s+/g,' ').trim().slice(0,240);
export function buildGuidance(doc: GuidanceContext, analysis?: SeoAnalysis): GuidanceItem[] {
  const result:GuidanceItem[]=[]; const type=guidanceType(doc); const limited=doc.kind==='page' && doc.capture?.source!=='rendered';
  const parsed=typeof DOMParser==='undefined'?null:new DOMParser().parseFromString(doc.html,'text/html');
  const paragraph=parsed?.querySelector('p')?.textContent || '';
  const headings=Array.from(parsed?.querySelectorAll('h2,h3')||[]).map(n=>n.textContent||'').join(' · ');
  if(limited)result.push({id:'capture-confidence',title:'Verify the rendered content first',priority:'high',reason:'This audit uses a build fallback or an unverified inventory. Images, links and sections may be missing from the input.',action:'Refresh rendered content, then run analysis before editing the page to address content warnings.',evidence:`Source: ${doc.capture?.source || 'legacy build inventory'}`,field:'capture',marks:[],contextual:true});
  if(!/^en(?:[_-]|$)/i.test(doc.locale))return [...result,{id:'language',title:'English analysis is unavailable for this language',priority:'medium',reason:`The saved language is ${doc.locale}.`,action:'Review this page in its language; do not translate it merely to obtain a score.',evidence:'Language-specific analysis has not been installed.',field:'content',marks:[],contextual:true}];
  if(doc.robots.includes('noindex'))result.push({id:'noindex-context',title:'Confirm this page is intentionally noindex',priority:'medium',reason:'Search visibility checks are lower priority for a page intentionally excluded from search.',action:'Keep noindex when intentional. Focus on clear content and useful navigation.',evidence:doc.robots,field:'content',marks:[],contextual:true});
  if(!doc.focusKeyword.trim() && !doc.robots.includes('noindex'))result.push({id:'choose-keyphrase',title:'Choose the page’s main topic',priority:'high',reason:'SEO analysis needs a focus keyphrase.',action:'Choose a concise phrase that matches the question this page answers. Initial suggestions are content-based, not verified search demand.',evidence:doc.title,field:'keyword',marks:[],contextual:true});
  const checks=[...(analysis?.seoResults||[]),...(analysis?.readabilityResults||[])].filter(r=>r.rating==='bad'||r.rating==='ok');
  for(const check of checks){
    const id=check.id.toLowerCase(); let field:GuidanceField='content', action='Review the highlighted passage and address this check without changing the intended meaning.', evidence=check.marks?.[0]?.original || paragraph;
    const contextual = (type!=='article' && /textlength|external|density|subheading/.test(id)) || (doc.path==='/' && /slug|urlkeyword/.test(id)) || doc.robots.includes('noindex') || limited;
    if(/introduction/.test(id)){action=`Make the first paragraph explain the page’s main topic${doc.focusKeyword ? ` (“${doc.focusKeyword}”)` : ''} naturally. Check whether a shorter focus phrase fits the existing text better.`;evidence=paragraph;}
    else if(/metadescription/.test(id)){field='description';action='Write a specific summary of this page. Mention its topic naturally, retain important qualifications, and check the snippet preview.';evidence=doc.metaDescription;}
    else if(/title/.test(id)){field='title';action='Use a concise, descriptive title that matches the main heading and page content. Review the pixel preview; avoid repeating keywords.';evidence=doc.seoTitle||doc.title;}
    else if(/keyphraselength|usedkeywords/.test(id)){field='keyword';action='Review the focus phrase and other pages targeting it. Choose the clearest distinct intent; a shared phrase alone is not proof of harmful competition.';evidence=doc.focusKeyword;}
    else if(/density/.test(id)){field='content';action=type==='profile'?'Names naturally repeat in a short biography. Keep factual attribution; do not pad the profile to change its density score.':'Review whether the focus phrase matches the actual topic. Use relevant wording naturally; do not add repetitions to satisfy a quota.';evidence=doc.focusKeyword;}
    else if(/singleh1/.test(id)){action='Use one descriptive main heading. Turn subsequent section headings into H2 or H3 headings that reflect their hierarchy.';evidence=Array.from(parsed?.querySelectorAll('h1')||[]).map(n=>n.textContent||'').join(' · ');}
    else if(/subheadingstoolong/.test(id)){action='Divide long sections at useful topic changes with descriptive subheadings. Keep closely related explanations together.';evidence=headings;}
    else if(/subheading/.test(id)){action='Make existing section headings describe what each section answers. Use topic wording only where it helps readers.';evidence=headings;}
    else if(/image|alttext|altattribute/.test(id)){field='images';action=limited?'Capture the rendered page before treating image warnings as missing content.':'Inspect each informative image and describe its purpose in accurate alt text. Keep decorative images empty; avoid duplicate or stuffed descriptions.';evidence=Array.from(parsed?.querySelectorAll('img')||[]).map(n=>n.getAttribute('alt')||'(empty alt)').join(' · ') || 'No images in the analyzed content.';}
    else if(/internallink|externallink|competinglink/.test(id)){field='links';action=/competing/.test(id)?'Review links whose anchor matches this page’s focus phrase. Use an accurate destination label; do not remove a useful link merely to improve this score.':/internal/.test(id)?'Use the relevant link suggestions below. Add links where they help the reader’s next step; avoid unrelated links.':'Add authoritative sources where they support factual claims. A service or contact page does not need an arbitrary outbound-link quota.';evidence=`${parsed?.querySelectorAll('a[href]').length || 0} links in analyzed content.`;}
    else if(/slug|urlkeyword/.test(id)){field='slug';action=doc.path==='/'?'The homepage has no descriptive slug. Keep the root URL; this check is not applicable.':'Do not rename an established URL solely for this warning. Review its clarity and plan a redirect before any necessary change.';evidence=doc.path;}
    else if(/textlength/.test(id)){action=type==='article'?'Check whether the reader’s question is fully answered. Add missing explanations or verified examples only when useful; there is no required word quota.':`This is a ${type} page. Complete its purpose without padding it to an article-length target.`;evidence=`${plain(doc.html).trim().split(/\s+/).filter(Boolean).length} words in analyzed content.`;}
    else if(/sentencebeginnings/.test(id)){action='Review consecutive sentences that start with the same word. Vary the structure where it improves flow; keep repeated terminology when it is needed for clarity.';}
    else if(/passive/.test(id)){action='Where the actor is known and relevant, state who does what in the active voice. Keep passive wording when the action or recipient is the focus.';}
    else if(/transition/.test(id)){action='Make the relationship between ideas clear: use a transition for a contrast, cause, example or next step where that relationship exists. Do not insert connectors just to meet a percentage.';}
    else if(/paragraph/.test(id)){action='Split long paragraphs at a change of topic or step. Keep related sentences and necessary qualifications together.';}
    else if(/sentence|wordcomplexity|flesch/.test(id)){action='Simplify this passage: split overloaded sentences, explain unfamiliar terms, and retain necessary legal or safety qualifications.';}
    result.push({id:check.id,title:plain(check.text).split(':')[0]||check.id,priority:contextual?'low':check.rating==='bad'?'high':'medium',reason:plain(check.text),action,evidence:excerpt(evidence),field,marks:check.marks||[],contextual});
  }
  return result.sort((a,b)=>({high:0,medium:1,low:2}[a.priority]-{high:0,medium:1,low:2}[b.priority]));
}
