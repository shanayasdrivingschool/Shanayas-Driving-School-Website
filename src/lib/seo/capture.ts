export type ContentCapture = { source: 'rendered' | 'build-fallback' | 'cms'; capturedAt: string; origin?: string; words?: number; images?: number; links?: number };
export type RenderedCapture = { html: string; title: string; seoTitle: string; description: string; canonical: string; robots: string; capture: ContentCapture };
export const isSeoCapture = () => typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('seo_capture') === '1';
export function captureUrl(path: string, origin: string) {
  const url = new URL(path, origin);
  const decodedPath = decodeURIComponent(url.pathname);
  if (url.origin !== origin || !path.startsWith('/') || path.startsWith('//') || /[\\\s]/.test(path) || /^\/(admin|seo|affiliate|checkout|cart|giftcard|ref)(\/|$)/.test(decodedPath)) throw new Error('Only public pages on this website can be captured.');
  url.search = '?seo_capture=1'; url.hash = ''; return url;
}
/** Uses the mounted page, never the hidden crawler fallback or global navigation. */
export function extractRenderedContent(doc: Document, origin: string, capturedAt = new Date().toISOString()): RenderedCapture {
  const root = doc.querySelector('#root main, #root [role="main"]');
  if (!root || !root.querySelector('h1')) throw new Error('The page content has not finished rendering.');
  const clone = root.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('script,style,noscript,nav,footer,[role="navigation"],[role="dialog"],form,input,textarea,select,[data-seo-ignore],#seo-fallback').forEach(node=>node.remove());
  // Keep article headers, accordion answers and off-screen sections; remove only
  // explicitly hidden decorative/accessibility copies and application controls.
  clone.querySelectorAll('[aria-hidden="true"],[hidden],button').forEach(node=>{
    if (node.tagName === 'BUTTON' && node.closest('h1,h2,h3,h4,h5,h6')) node.replaceWith(...Array.from(node.childNodes));
    else node.remove();
  });
  clone.querySelectorAll('*').forEach(node=>{
    for (const attr of Array.from(node.attributes)) if (/^on/i.test(attr.name) || ['style','srcdoc'].includes(attr.name)) node.removeAttribute(attr.name);
  });
  const text = clone.textContent?.replace(/\s+/g,' ').trim() || '';
  if (text.length < 20) throw new Error('The rendered page is empty or still loading.');
  const meta = (name: string) => doc.querySelector(`meta[name="${name}"]`)?.getAttribute('content') || '';
  return { html: clone.innerHTML, title: clone.querySelector('h1')!.textContent?.trim() || doc.title, seoTitle: doc.title,
    description: meta('description'), canonical: doc.querySelector('link[rel="canonical"]')?.getAttribute('href') || '', robots: `${/\bnoindex\b/i.test(meta('robots')) ? 'noindex' : 'index'}, ${/\bnofollow\b/i.test(meta('robots')) ? 'nofollow' : 'follow'}`,
    capture: { source: 'rendered', capturedAt, origin, words: text.split(/\s+/u).length, images: clone.querySelectorAll('img').length, links: clone.querySelectorAll('a[href]').length } };
}
export function captureRenderedPage(path: string, { signal, timeoutMs = 25000 }: { signal?: AbortSignal; timeoutMs?: number } = {}): Promise<RenderedCapture> {
  const url = captureUrl(path, window.location.origin);
  return new Promise((resolve,reject)=>{
    const frame = document.createElement('iframe'); frame.title='SEO content capture'; frame.setAttribute('aria-hidden','true'); frame.tabIndex=-1;
    frame.style.cssText='position:fixed;left:-10000px;top:0;width:1280px;height:900px;border:0;pointer-events:none';
    let last=''; let stable=0; const started=Date.now();
    const cleanup=()=>{clearInterval(poll);clearTimeout(deadline);signal?.removeEventListener('abort',abort);frame.remove();};
    const fail=(error: Error)=>{cleanup();reject(error);};
    const abort=()=>fail(new DOMException('Content capture stopped.','AbortError'));
    if(signal?.aborted){reject(new DOMException('Content capture stopped.','AbortError'));return;}
    signal?.addEventListener('abort',abort,{once:true});
    frame.onerror=()=>fail(new Error('Could not load the page for analysis.'));
    const poll=setInterval(()=>{
      try {
        const doc=frame.contentDocument; if(!doc || !frame.contentWindow || frame.contentWindow.location.href==='about:blank')return;
        if(frame.contentWindow.location.pathname.replace(/\/$/,'')!==url.pathname.replace(/\/$/,''))return fail(new Error('This route redirects. Capture its destination instead.'));
        const capture=extractRenderedContent(doc,url.origin);
        const signature=capture.html+capture.seoTitle+capture.description+capture.canonical+capture.robots;
        if(signature!==last){last=signature;stable=Date.now();return;}
        if(Date.now()-stable<1200 || Date.now()-started<2500 || doc.querySelector('#root [aria-busy="true"]'))return;
        cleanup();resolve(capture);
      }catch{/* Lazy routes may not have mounted yet. The bounded timeout reports failure. */}
    },250);
    const deadline=setTimeout(()=>fail(new Error(`Rendered content did not settle within ${Math.ceil(timeoutMs / 1000)} seconds. Existing content was kept.`)),timeoutMs);
    frame.src=url.href;document.body.append(frame);
  });
}
