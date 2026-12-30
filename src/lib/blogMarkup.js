// Shared by the browser renderer and the static build so CMS imports keep
// images and accessible tables without accepting executable markup.
const tags = new Set('a blockquote br caption code div em figure figcaption h1 h2 h3 h4 h5 h6 hr img li ol p pre span strong sub sup table tbody td th thead tr ul'.split(' '));
const removeWithContents = new Set(['script', 'style', 'iframe', 'object', 'embed', 'template']);
const attributes = {
  blockquote: new Set(['cite']),
  a: new Set(['href', 'target', 'rel']),
  img: new Set(['src', 'srcset', 'sizes', 'alt', 'width', 'height', 'loading', 'decoding']),
  div: new Set(['role', 'aria-label', 'tabindex']),
  th: new Set(['scope', 'colspan', 'rowspan']),
  td: new Set(['colspan', 'rowspan']),
};
const classes = new Set('my-4 my-5 my-6 my-7 my-8 mb-4 mb-6 mb-8 mt-2 mt-3 mt-4 mt-6 overflow-x-auto rounded-lg rounded-xl rounded-2xl border border-slate-200 h-auto w-full bg-slate-50 bg-slate-100 text-sm text-xs leading-relaxed text-slate-500 text-slate-600 sr-only not-prose object-cover'.split(' '));
const localUrl = value => /^\/(?!\/)/.test(value) && !/[\\\u0000-\u0020]/.test(value);
const imageUrl = value => {
  if (localUrl(value)) return true;
  if (!/^https:\/\//i.test(value) || /[\\\u0000-\u0020]/.test(value)) return false;
  try { const url = new URL(value); return Boolean(url.hostname) && !url.username && !url.password; } catch { return false; }
};
const linkUrl = value => localUrl(value) || value.startsWith('#') || /^(https?:|mailto:|tel:)/i.test(value);

export function sanitizeBlogDocument(root) {
  for (const element of Array.from(root.querySelectorAll('*'))) {
    const tag = element.tagName.toLowerCase();
    if (removeWithContents.has(tag)) { element.remove(); continue; }
    if (!tags.has(tag)) { element.replaceWith(...Array.from(element.childNodes)); continue; }
    for (const attribute of Array.from(element.attributes)) {
      const name = attribute.name.toLowerCase();
      if (name === 'class') {
        const safe = attribute.value.split(/\s+/).filter(value => classes.has(value)).join(' ');
        if (safe) element.setAttribute('class', safe); else element.removeAttribute('class');
      } else if (name === 'lang' && /^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(attribute.value)) {
        continue;
      } else if (name === 'dir' && ['ltr', 'rtl', 'auto'].includes(attribute.value)) {
        continue;
      } else if (name === 'id' && /^h[1-6]$/.test(tag) && /^[a-z][a-z0-9-]*$/i.test(attribute.value)) {
        continue;
      } else if (!attributes[tag]?.has(name)) element.removeAttribute(attribute.name);
    }
    if (tag === 'blockquote' && !linkUrl(element.getAttribute('cite') || '')) element.removeAttribute('cite');
    if (tag === 'a') {
      if (!linkUrl(element.getAttribute('href') || '')) element.removeAttribute('href');
      if (element.getAttribute('target') === '_blank') element.setAttribute('rel', 'noopener noreferrer');
      else { element.removeAttribute('target'); element.removeAttribute('rel'); }
    }
    if (tag === 'img') {
      if (!imageUrl(element.getAttribute('src') || '')) { element.remove(); continue; }
      const candidates = (element.getAttribute('srcset') || '').split(',').map(value => value.trim()).filter(Boolean);
      if (!candidates.length || !candidates.every(candidate => {
        const match = candidate.match(/^(\S+)\s+(\d+w|(?:\d+(?:\.\d+)?)x)$/);
        return match && imageUrl(match[1]);
      })) element.removeAttribute('srcset');
      if (/[<>"'\\]/.test(element.getAttribute('sizes') || '')) element.removeAttribute('sizes');
      for (const name of ['width', 'height']) if (!/^[1-9]\d{0,4}$/.test(element.getAttribute(name) || '')) element.removeAttribute(name);
      element.setAttribute('loading', 'lazy'); element.setAttribute('decoding', 'async');
      if (!element.hasAttribute('alt')) element.setAttribute('alt', '');
    }
    if (tag === 'div') {
      if (element.getAttribute('role') !== 'region') element.removeAttribute('role');
      if (element.getAttribute('tabindex') !== '0') element.removeAttribute('tabindex');
    }
  }
  for (const table of Array.from(root.querySelectorAll('table'))) {
    let wrapper = table.parentElement;
    if (wrapper === root || wrapper.tagName.toLowerCase() !== 'div' || wrapper.children.length !== 1) {
      wrapper = root.ownerDocument.createElement('div'); table.replaceWith(wrapper); wrapper.append(table);
    }
    wrapper.className = 'my-7 overflow-x-auto rounded-xl border border-slate-200';
    wrapper.setAttribute('role', 'region'); wrapper.setAttribute('tabindex', '0');
    wrapper.setAttribute('aria-label', wrapper.getAttribute('aria-label') || table.querySelector('caption')?.textContent?.trim() || 'Article table');
  }
  return root.innerHTML;
}
