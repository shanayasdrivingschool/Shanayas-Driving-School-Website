import { describe, it, expect, vi, afterEach } from 'vitest';
import { captureUrl, extractRenderedContent, captureRenderedPage } from './capture';
const parse = (html: string) => new DOMParser().parseFromString(html, 'text/html');
afterEach(() => vi.useRealTimers());
describe('rendered content capture', () => {
  it('captures mounted page content, headings, images and links without global chrome or hidden fallback', () => {
    const page = parse('<head><title>Parking guide</title><meta name="description" content="Rendered summary"><meta name="robots" content="noindex, max-image-preview:large"><link rel="canonical" href="https://example.com/parking/"></head><body><div id="seo-fallback"><main><h1>Wrong fallback</h1></main></div><div id="root"><main><h1>Parking guide</h1><nav>Menu <a href="/global/">Global</a></nav><header><p>Article introduction with useful advice.</p></header><h2><button>Parking questions</button></h2><section><p>Use careful observation.</p><img src="/parking.jpg" alt="Parking diagram"><a href="/guide/">Full guide</a></section><div aria-hidden="true">Duplicate</div><form>Form controls</form><footer>Footer</footer></main></div></body>');
    const capture = extractRenderedContent(page, 'https://example.com', '2026-12-31');
    expect(capture.title).toBe('Parking guide');
    expect(capture.html).toContain('Parking questions');
    expect(capture.html).toContain('Article introduction');
    expect(capture.html).not.toMatch(/Wrong fallback|Menu|Global|Duplicate|Form controls|Footer|<button/);
    expect(capture).toMatchObject({ description: 'Rendered summary', robots: 'noindex, follow', capture: { source: 'rendered', images: 1, links: 1 } });
  });
  it('rejects incomplete pages instead of replacing the inventory with empty content', () => {
    expect(() => extractRenderedContent(parse('<div id="root">Loading…</div>'), 'https://example.com')).toThrow('finished rendering');
  });
  it('limits capture to public same-origin routes and strips tracking parameters', () => {
    expect(captureUrl('/guide/?ref=private#section', 'https://example.com').href).toBe('https://example.com/guide/?seo_capture=1');
    for (const path of ['https://other.test/a', '//other.test/a', '/admin/seo', '/seo/blogs', '/checkout/', '/%61dmin/users', '/a/../admin/']) expect(() => captureUrl(path, 'https://example.com')).toThrow();
  });
  it('removes the temporary iframe on cancellation and timeout', async () => {
    vi.useFakeTimers();
    const controller = new AbortController();
    const capture = captureRenderedPage('/example/', { signal: controller.signal });
    const rejected = expect(capture).rejects.toMatchObject({ name: 'AbortError' });
    expect(document.querySelector('iframe')).not.toBeNull(); controller.abort(); await rejected;
    expect(document.querySelector('iframe')).toBeNull();
    const timeout = captureRenderedPage('/example/', { timeoutMs: 1000 });
    const timedOut = expect(timeout).rejects.toThrow('Existing content was kept');
    await vi.advanceTimersByTimeAsync(1000); await timedOut;
    expect(document.querySelector('iframe')).toBeNull();
  });
});
