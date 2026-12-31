import { SeoWorkerClient } from './seo/seoWorkerClient.js';

export function measureSeoTitle(title, font = '20px Arial') {
  if (typeof document === 'undefined') return 0;
  const context = document.createElement('canvas').getContext('2d');
  if (!context) return 0;
  context.font = font;
  return Math.round(context.measureText(title).width);
}

// Preserve the six-field API for the blog editor while the shared worker client
// also supports the SEO studio's advanced inputs and marking information.
export async function analyzeSeo(input, { signal } = {}) {
  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    throw new Error('Content analysis is available in the browser editor only.');
  }
  if (signal?.aborted) throw new DOMException('Analysis cancelled.', 'AbortError');
  const baseUrl = input.baseUrl || 'https://www.shanayasdrivingschool.com';
  const client = new SeoWorkerClient({ debounceMs: 0 });
  const cancel = () => client.dispose();
  signal?.addEventListener('abort', cancel, { once: true });
  try {
    const analysis = await client.analyze({
      ...input, locale: input.locale || 'en_CA', baseUrl,
      permalink: input.permalink || new URL(`/blog/${input.slug}/`, baseUrl).href,
      titleWidth: input.titleWidth ?? measureSeoTitle(input.title),
    });
    const [{ default: Jed }, { default: scoreToRating }] = await Promise.all([
      import('jed'), import('yoastseo/build/scoring/interpreters/scoreToRating.js'),
    ]);
    const unwrap = (value) => value.default ?? value;
    const i18n = new (unwrap(Jed))({ domain: 'messages', locale_data: { messages: {
      '': { domain: 'messages', lang: 'en_CA', plural_forms: 'nplurals=2; plural=(n != 1);' },
    } } });
    const normalize = (items) => items.map(result => {
      const kind = unwrap(scoreToRating)(result.score);
      return { ...result, kind,
        rating: kind === 'good' ? 'good' : kind === 'ok' || kind === 'feedback' ? 'ok' : 'bad',
        text: new DOMParser().parseFromString(result.text, 'text/html').body.textContent ?? '',
      };
    });
    return { ...analysis, seoResults: normalize(analysis.seoResults), readabilityResults: normalize(analysis.readabilityResults),
      summary: i18n.translate('%1$d SEO checks and %2$d readability checks').fetch(analysis.seoResults.length, analysis.readabilityResults.length),
    };
  } finally {
    signal?.removeEventListener('abort', cancel);
    client.dispose();
  }
}
