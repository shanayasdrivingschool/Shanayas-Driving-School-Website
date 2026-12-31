import { Worker as NodeWorker } from 'node:worker_threads';
import { readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SeoWorkerClient } from './seoWorkerClient.js';
import { highlightMarks } from './markers';

// Opt in after a production build: this runs its actual worker artifact, without
// substituting fake scores or requiring a browser automation connection.
const output = process.env.SEO_WORKER_TEST_BUILD;
const clients: SeoWorkerClient[] = [];
afterEach(() => { clients.forEach(client => client.dispose()); vi.unstubAllGlobals(); });
describe.skipIf(!output)('built Yoast worker protocol', () => {
  beforeEach(() => {
    const directory = path.join(output!, 'assets');
    const artifact = readdirSync(directory).find(file => /^seo\.worker-.*\.js$/.test(file))!;
    expect(artifact).toBeTruthy();
    class BrowserWorker {
      onmessage?: (event: { data: unknown }) => void;
      onerror?: (error: Error) => void;
      thread: NodeWorker;
      constructor() {
        this.thread = new NodeWorker(`
          const { parentPort, workerData } = require('node:worker_threads');
          globalThis.self = globalThis;
          globalThis.postMessage = data => parentPort.postMessage(data);
          let ready = false; const pending = [];
          parentPort.on('message', data => ready ? globalThis.onmessage({data}) : pending.push(data));
          import(workerData).then(() => { ready = true; pending.forEach(data => globalThis.onmessage({data})); });
        `, { eval: true, workerData: pathToFileURL(path.join(directory, artifact)).href });
        this.thread.on('message', data => this.onmessage?.({ data }));
        this.thread.on('error', error => this.onerror?.(error));
      }
      postMessage(data: unknown) { this.thread.postMessage(data); }
      terminate() { void this.thread.terminate(); }
    }
    vi.stubGlobal('Worker', BrowserWorker);
  });
  it('initializes, evaluates, unwraps results, and handles repeated inputs', async () => {
    const client = new SeoWorkerClient({ debounceMs: 0, timeoutMs: 10000 }); clients.push(client);
    const input = { htmlContent: '<h1>Article planning</h1><p>First, plan an article. Then, answer the question clearly.</p>', keyword: 'article', title: 'Article planning', description: 'Plan an article.', slug: 'article', baseUrl: 'https://example.com', permalink: 'https://example.com/article/', titleWidth: 150 };
    const result = await client.analyze(input);
    expect(result.seoScore).toBeGreaterThan(0);
    expect(result.seoResults.length).toBeGreaterThan(5);
    expect(result.readabilityResults.length).toBeGreaterThan(0);
    expect(result.morphology).toBe(true);
    expect(result.morphologySource).toBe('porter2');
    expect(result.customMorphologyStatus).toBe('unavailable');
    expect(result.seoResults.filter(item => item.score === -1)).toEqual([]);
    expect(result.seoResults.filter(item => item.score < -1).every(item => item.rating === 'bad')).toBe(true);
    const duplicate = await client.analyze({ ...input, keywordUsage: ['post:other'], inclusiveLanguage: true,
      relatedKeyphrases: [{ id: 'related', keyword: 'planning', synonyms: 'preparation' }] });
    expect(duplicate.seoResults.find(item => item.id.includes('usedKeywords'))?.text).toContain('once before');
    expect(duplicate.related.related.results.length).toBeGreaterThan(0);
    expect(duplicate.inclusiveScore).toBe(90);
    const inclusive = await client.analyze({ ...input, inclusiveLanguage: true, htmlContent: '<p>This invention will help all of mankind.</p>' });
    expect(inclusive.inclusiveResults.some(item => item.id === 'mankind')).toBe(true);
    const cornerstone = await client.analyze({ ...input, cornerstone: true });
    expect(cornerstone.seoResults.length).toBeGreaterThan(0);
    const plain = await client.analyze({ ...input, relatedKeyphrases: [], inclusiveLanguage: false });
    expect(plain.related).toEqual({}); expect(plain.inclusiveResults).toEqual([]);
    const longSentence = 'The sentence contains many words because it deliberately describes several different ideas and combines them into one sentence which is quite difficult for the reader to follow without taking a break.';
    const marked = await client.analyze({ ...input, htmlContent: `<h1>Article planning</h1><p>${longSentence} ${longSentence}</p>` });
    expect(marked.readabilityResults.some(item => item.marks.length > 0)).toBe(true);
    const empty = await client.analyze({ ...input, keyword: '', htmlContent: '' });
    expect(empty.seoScore).toBeNull();
    expect(empty.readabilityScore).toBeNull();
    await expect(client.analyze({ ...input, locale: 'ur_PK' })).rejects.toThrow('English');
  }, 15000);
  const sample = (word: string, keyword = 'run') => ({
    htmlContent: `<h1>A practical guide</h1><p>${word} through a clear example. ${'This useful example explains the process for readers. '.repeat(20)}</p><h2>${word} with care</h2><p>${word} through another example. ${'Consider each step and compare the available choices. '.repeat(20)}</p><h2>More details</h2><p>Finish the guide.</p>`,
    keyword, title: `${word} with care`, description: `${word} with a clear guide.`, slug: 'guide',
    baseUrl: 'https://example.com', permalink: 'https://example.com/guide/', titleWidth: 150,
  });
  const makeClient = (options = {}) => { const client = new SeoWorkerClient({ debounceMs: 0, timeoutMs: 10000, ...options }); clients.push(client); return client; };
  it.each([['run','runs'], ['run','running'], ['website','websites'], ['borrow','borrowed']])('matches %s / %s in titles, headings, introductions, descriptions and density', async (base, variation) => {
    const client = makeClient();
    const exact = await client.analyze(sample(base, base));
    const input = sample(variation.toUpperCase(), base);
    const varied = await client.analyze(input);
    for (const id of ['keyphraseInSEOTitle','introductionKeyword','subheadingsKeyword','metaDescriptionKeyword','keyphraseDensity']) {
      const expected = exact.seoResults.find(item => item.id === id);
      expect(expected, id).toBeTruthy();
      expect(expected!.score, id).toBeGreaterThan(5);
      // Yoast intentionally awards 9 for an exact title prefix, 6 for word forms.
      expect(varied.seoResults.find(item => item.id === id)?.score, id).toBe(id === 'keyphraseInSEOTitle' ? 6 : expected!.score);
    }
    const density = varied.seoResults.find(item => item.id === 'keyphraseDensity')!;
    expect(density.marks.length).toBeGreaterThan(0);
    const preview = new DOMParser().parseFromString(highlightMarks(input.htmlContent, density.marks), 'text/html');
    expect(Array.from(preview.querySelectorAll('mark, .yoast-text-mark')).some(mark => mark.textContent?.includes(variation.toUpperCase())), JSON.stringify(density.marks)).toBe(true);
    expect(preview.body.textContent).toBe(new DOMParser().parseFromString(input.htmlContent, 'text/html').body.textContent);
  });
  it('preserves exact quoted phrases, avoids substring matches and does not pretend to lemmatize irregular forms', async () => {
    const client = makeClient();
    for (const input of [sample('running', '"run"'), sample('runway', 'run'), sample('ran', 'run')]) {
      const result = await client.analyze(input);
      expect(result.seoResults.find(item => item.id === 'introductionKeyword')!.score).toBeLessThan(6);
      expect(result.seoResults.find(item => item.id === 'keyphraseDensity')!.text).toContain('0 times');
    }
  });
  it('stems synonyms and related keyphrases through the real assessor pipeline', async () => {
    const result = await makeClient().analyze({ ...sample('running', 'exercise'), synonyms: 'run',
      relatedKeyphrases: [{ id: 'related', keyword: 'run', synonyms: '' }] });
    expect(result.seoResults.find(item => item.id === 'introductionKeyword')!.score).toBe(9);
    expect(result.related.related.results.find(item => item.id === 'introductionKeyword')!.score).toBe(9);
    expect(result.related.related.results.some(item => item.score === -1)).toBe(false);
  });
  it('keeps Porter2 analysis available after missing, invalid or cross-origin custom data', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: false }); vi.stubGlobal('fetch', fetchMock);
    const missing = await makeClient({ morphologyUrl: '/missing.json' }).analyze(sample('running'));
    expect(missing.morphologySource).toBe('porter2'); expect(missing.morphologyWarning).toContain('could not be loaded');
    const invalid = await makeClient({ morphologyData: { en: { nouns: {}, verbs: {}, adjectives: {} } } }).analyze(sample('running'));
    expect(invalid.customMorphologyStatus).toBe('invalid');
    expect(invalid.seoResults.find(item => item.id === 'introductionKeyword')!.score).toBe(9);
    const crossOrigin = await makeClient({ morphologyUrl: 'https://outside.example/morphology.json' }).analyze(sample('running'));
    expect(crossOrigin.morphologyWarning).toContain('same-origin');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

});
