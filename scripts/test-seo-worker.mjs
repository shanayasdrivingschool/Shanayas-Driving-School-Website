// Exercise the exact browser worker artifact in an isolated Node worker thread.
// This verifies bundled execution/protocol, not browser layout or screenshots.
import { Worker } from 'node:worker_threads';
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import WrapperModule from 'yoastseo/build/worker/AnalysisWorkerWrapper.js';
import PaperModule from 'yoastseo/build/values/Paper.js';
const unwrap = value => value.default ?? value;
const directory = path.resolve(process.argv[2] || 'public_html', 'assets');
const workerFile = (await readdir(directory)).find(file => /^seo\.worker-.*\.js$/.test(file));
assert(workerFile, 'Build the app first: no SEO worker artifact found');
const code = `
  const { parentPort, workerData } = require('node:worker_threads');
  globalThis.self = globalThis;
  globalThis.postMessage = value => parentPort.postMessage(value);
  parentPort.on('message', data => globalThis.onmessage({ data }));
  import(workerData).then(() => parentPort.postMessage({ ready: true }));
`;
const thread = new Worker(code, { eval: true, workerData: pathToFileURL(path.join(directory, workerFile)).href });
const deadline = setTimeout(() => { console.error('Worker smoke test timed out'); thread.terminate(); process.exitCode = 1; }, 20000);
try {
  await new Promise((resolve, reject) => { thread.once('message', resolve); thread.once('error', reject); });
  console.log("Worker artifact loaded");
  const adapter = { postMessage: data => thread.postMessage(data), onmessage: null, onerror: null };
  thread.on('message', data => adapter.onmessage?.({ data }));
  thread.on('error', error => adapter.onerror?.(error));
  const wrapper = new (unwrap(WrapperModule))(adapter);
  await wrapper.initialize({ locale: 'en_CA', contentAnalysisActive: true, keywordAnalysisActive: true, logLevel: 'ERROR' });
  const { result: capability } = await wrapper.sendMessage('context', { keyword: 'article', keywordUsage: [] }, 'site');
  console.log("Context handler responded", capability);
  assert.equal(capability.morphology, true);
  assert.equal(capability.morphologySource, 'porter2');
  assert.equal(capability.customMorphologyStatus, 'unavailable');
  console.log('Worker initialized');
  const paper = new (unwrap(PaperModule))('<h1>Plan an article</h1><p>First, plan an article for your readers. Then, write a useful answer.</p><h2>Choose a question</h2><p>A clear question helps readers.</p>', {
    keyword: 'article', title: 'Plan an article', description: 'Plan an article with a useful answer.', slug: 'article',
    titleWidth: 150, locale: 'en_CA', permalink: 'https://example.com/article/',
  });
  const { result } = await wrapper.analyzeRelatedKeywords(paper, {});
  assert(result.seo[''].results.length > 5);
  assert(result.readability.results.length > 0);
  for (const item of [...result.seo[''].results, ...result.readability.results]) assert.notEqual(item.getScore(), -1, item.getText());
  assert(Number.isFinite(result.seo[''].score));
  console.log(`Bundled worker passed: SEO ${result.seo[''].score}, readability ${result.readability.score}`);
} finally { clearTimeout(deadline); await thread.terminate(); }
