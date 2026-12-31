import { DOMParser } from 'linkedom';
import { AnalysisWebWorker } from 'yoastseo';
import EnglishResearcher from 'yoastseo/build/languageProcessing/languages/en/Researcher';
import PreviouslyUsedKeyword from 'yoastseo/build/bundledPlugins/previouslyUsedKeywords';
import stem from 'wink-porter2-stemmer';
import { validateMorphologyData } from './morphology.js';

// This parser runs only in the worker; neither window nor browser globals are
// touched by server rendering or by importing the client module.
globalThis.DOMParser = class WorkerDOMParser extends DOMParser {
  parseFromString(html, type) {
    // LinkeDOM does not wrap HTML fragments in body as the browser parser does.
    return super.parseFromString(type === 'text/html' && !/<(?:html|body)\b/i.test(html)
      ? `<!doctype html><html><body>${html}</body></html>` : html, type);
  }
};
const researcher = new EnglishResearcher();
const yoastGetStemmer = researcher.getHelper('getStemmer');
const porter2 = word => stem(word.toLowerCase());
researcher.addHelper('getStemmer', () => porter2);
const engine = new AnalysisWebWorker(self, researcher);
let keywordUsageKnown = true;
const duplicates = new PreviouslyUsedKeyword(engine, {
  usedKeywords: {}, usedKeywordsPostTypes: {},
  searchUrl: '/admin/seo?search={keyword}', postUrl: '/admin/seo?document={id}',
});
engine.registerAssessment('usedKeywords', { identifier: 'previouslyUsedKeywords-usedKeywords', isApplicable: () => keywordUsageKnown, getResult: duplicates.assess.bind(duplicates) }, 'previouslyUsedKeywords');
engine.registerMessageHandler('context', ({ keyword, keywordUsage, keywordUsageKnown: usageKnown = true, morphologyData }) => {
  // Reset each context: removing a custom file must not retain its rules.
  researcher.addResearchData('morphology', {});
  researcher.addHelper('getStemmer', () => porter2);
  let morphologySource = 'porter2';
  let customMorphologyStatus = 'unavailable';
  let morphologyWarning = '';
  if (morphologyData) {
    try {
      researcher.addResearchData('morphology', validateMorphologyData(morphologyData));
      const customStemmer = yoastGetStemmer(researcher);
      // Exercise Yoast's rule reader before advertising availability.
      for (const word of ['website', 'websites', 'run', 'runs', 'running', 'borrowed', 'children', 'better', 'quickly', "teacher's"]) {
        if (typeof customStemmer(word) !== 'string') throw new Error('Invalid morphology rules.');
      }
      researcher.addHelper('getStemmer', yoastGetStemmer);
      morphologySource = 'custom'; customMorphologyStatus = 'loaded';
    } catch {
      researcher.addResearchData('morphology', {});
      customMorphologyStatus = 'invalid';
      morphologyWarning = 'Custom morphology data is incompatible with Yoast 3.7. Porter2 remains active.';
    }
  }
  keywordUsageKnown = usageKnown;
  duplicates.updateKeywordUsage({ [keyword]: keywordUsage || [] }, {});
  engine.clearCache();
  return { morphology: true, morphologySource, customMorphologyStatus, morphologyWarning };
}, 'site');
engine.register();
