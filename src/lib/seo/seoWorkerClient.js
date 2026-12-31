import scoreToRating from "yoastseo/build/scoring/interpreters/scoreToRating.js";
import { validateMorphologyData, MAX_MORPHOLOGY_BYTES } from './morphology.js';
const unwrap = (module) => module.default?.default ?? module.default ?? module;
const aborted = () => new DOMException('Analysis superseded or stopped.', 'AbortError');
const score = (value) => Number.isFinite(value) && value >= 0 ? Math.min(100, Math.round(value)) : null;
const results = (items = []) => items.filter(item => item.hasText()).map((item, index) => ({
  id: item.getIdentifier() || `yoast-assessment-${index}`, score: item.getScore(), text: item.getText(),
  rating: item.getScore() === -1 ? 'unavailable' : unwrap(scoreToRating)(item.getScore()) === 'feedback' ? 'ok' : unwrap(scoreToRating)(item.getScore()),
  marks: item.getMarks().map(mark => ({ original: mark.getOriginal(), marked: mark.getMarked(),
    fieldsToMark: mark.getFieldsToMark(), position: mark.getPosition() })),
}));

export class SeoWorkerClient {
  constructor({ debounceMs = 500, timeoutMs = 45000, morphologyUrl = import.meta.env?.VITE_YOAST_MORPHOLOGY_URL || '', morphologyData = null } = {}) {
    this.debounceMs = debounceMs; this.timeoutMs = timeoutMs; this.morphologyUrl = morphologyUrl;
    this.morphologyData = morphologyData; this.morphologyWarning = ''; this.morphologyLoadAttempted = false;
    this.disposed = false; this.running = false; this.sequence = 0; this.pending = null;
  }
  analyze(input) {
    if (this.disposed) return Promise.reject(aborted());
    this.sequence++;
    clearTimeout(this.timer);
    this.pending?.reject(aborted());
    return new Promise((resolve, reject) => {
      this.pending = { input, resolve, reject, sequence: this.sequence, ready: false };
      this.timer = setTimeout(() => { if (this.pending) this.pending.ready = true; void this.drain(); }, this.debounceMs);
    });
  }
  async initialize() {
    if (this.wrapper) return;
    if (typeof window === 'undefined' || typeof Worker === 'undefined') throw new Error('Background analysis is unavailable in this browser. Editing and saving remain available.');
    const [wrapperModule, paperModule] = await Promise.all([
      import('yoastseo/build/worker/AnalysisWorkerWrapper'), import('yoastseo/build/values/Paper'),
    ]);
    if (this.disposed) throw aborted();
    this.Paper = unwrap(paperModule);
    this.worker = new Worker(new URL('./seo.worker.js', import.meta.url), { type: 'module', name: 'yoast-seo' });
    this.wrapper = new (unwrap(wrapperModule))(this.worker);
    if (this.morphologyUrl && !this.morphologyData && !this.morphologyLoadAttempted) {
      this.morphologyLoadAttempted = true;
      const controller = new AbortController(); this.morphologyAbort = controller;
      const deadline = setTimeout(() => controller.abort(), 15000);
      try {
        const url = new URL(this.morphologyUrl, window.location.origin);
        if (url.origin !== window.location.origin) throw new Error('Use a same-origin URL for custom morphology data.');
        const response = await fetch(url, { credentials: 'same-origin', redirect: 'error', signal: controller.signal });
        if (!response.ok) throw new Error('Configured morphology data could not be loaded.');
        if (Number(response.headers.get('content-length')) > MAX_MORPHOLOGY_BYTES) throw new Error('Morphology JSON exceeds 20 MB.');
        const json = await response.text();
        if (new TextEncoder().encode(json).length > MAX_MORPHOLOGY_BYTES) throw new Error('Morphology JSON exceeds 20 MB.');
        this.morphologyData = validateMorphologyData(JSON.parse(json));
      } catch (error) {
        this.morphologyWarning = `${error instanceof Error ? error.message : 'Custom morphology could not be loaded.'} Porter2 remains active.`;
      } finally {
        clearTimeout(deadline); this.morphologyAbort = null;
      }
    }
  }
  async execute(input) {
    const locale = (input.locale || 'en_CA').replace('-', '_');
    if (!/^en(?:_|$)/i.test(locale)) throw new Error('This installation analyses English only. This page is unscored because its language is not English.');
    await this.initialize();
    await this.wrapper.initialize({ locale, contentAnalysisActive: true, keywordAnalysisActive: true,
      inclusiveLanguageAnalysisActive: Boolean(input.inclusiveLanguage), useCornerstone: Boolean(input.cornerstone), logLevel: 'ERROR' });
    const { result: capability } = await this.wrapper.sendMessage('context', {
      keyword: input.keyword, keywordUsage: input.keywordUsage || [], keywordUsageKnown: input.keywordUsageKnown !== false, morphologyData: this.morphologyData,
    }, 'site');
    if (this.disposed) throw aborted();
    const paper = new this.Paper(input.htmlContent, { keyword: input.keyword, synonyms: input.synonyms || '', title: input.title,
      description: input.description, slug: input.slug, locale, permalink: input.permalink,
      titleWidth: input.titleWidth || 0, baseUrl: input.baseUrl, keywordUsage: input.keywordUsage || [] });
    // Paper.keywordUsage alone is not a Yoast 3.7 assessment. The worker wires
    // these IDs into Yoast's bundled PreviouslyUsedKeyword plugin as well.
    const related = Object.fromEntries((input.relatedKeyphrases || []).filter(item => item.keyword.trim()).map(item => [item.id, { keyword: item.keyword, synonyms: item.synonyms }]));
    const { result: raw } = await this.wrapper.analyzeRelatedKeywords(paper, related);
    return { seoScore: input.keyword.trim() ? score(raw.seo?.['']?.score) : null,
      readabilityScore: input.htmlContent.trim() ? score(raw.readability?.score) : null,
      inclusiveScore: input.inclusiveLanguage ? score(raw.inclusiveLanguage?.score) : null,
      seoResults: results(raw.seo?.['']?.results), readabilityResults: results(raw.readability?.results),
      inclusiveResults: input.inclusiveLanguage ? results(raw.inclusiveLanguage?.results) : [],
      related: Object.fromEntries(Object.keys(related).map(id => [id, { score: score(raw.seo?.[id]?.score), results: results(raw.seo?.[id]?.results) }])),
      ...capability,
      customMorphologyStatus: this.morphologyWarning ? 'unavailable' : capability.customMorphologyStatus,
      morphologyWarning: this.morphologyWarning || capability.morphologyWarning,
      engineVersion: '3.7.0', analyzedAt: new Date().toISOString() };
  }
  async drain() {
    if (this.running || !this.pending?.ready || this.disposed) return;
    this.running = true;
    const job = this.pending; this.pending = null; this.active = job;
    let timeout;
    const cancellation = new Promise((_, reject) => { this.cancelActive = () => reject(aborted()); });
    try {
      const value = await Promise.race([this.execute(job.input), cancellation, new Promise((_, reject) => {
        timeout = setTimeout(() => reject(new Error('Analysis timed out. Retry to restart the worker.')), this.timeoutMs);
      })]);
      if (this.disposed || job.sequence !== this.sequence) job.reject(aborted()); else job.resolve(value);
    } catch (error) {
      this.resetWorker();
      job.reject(error instanceof Error ? error : new Error('Background analysis failed. Retry to restart it.'));
    } finally {
      clearTimeout(timeout); this.cancelActive = null; this.running = false; this.active = null;
      if (!this.disposed) void this.drain();
    }
  }
  resetWorker() { this.morphologyAbort?.abort(); this.worker?.terminate(); this.worker = null; this.wrapper = null; }
  dispose() {
    this.disposed = true; this.sequence++; clearTimeout(this.timer);
    this.pending?.reject(aborted()); this.active?.reject(aborted()); this.cancelActive?.(); this.pending = null; this.resetWorker();
  }
}
