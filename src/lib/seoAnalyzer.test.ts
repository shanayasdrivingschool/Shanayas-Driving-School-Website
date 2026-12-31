import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ analyze: vi.fn(), dispose: vi.fn() }));
vi.mock('./seo/seoWorkerClient.js', () => ({ SeoWorkerClient: class { analyze = mocks.analyze; dispose = mocks.dispose; } }));
import { analyzeSeo } from "./seoAnalyzer.js";
const input = { htmlContent: '<p>Article</p>', keyword: 'article', title: 'Article title', description: 'A description', slug: 'article' };
beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ measureText: () => ({ width: 220 }) } as never);
  mocks.analyze.mockResolvedValue({ seoScore: 70, readabilityScore: 90, seoResults: [
    { id: 'good', score: 8, text: '<strong>Useful</strong> title' },
    { id: 'ok', score: 5, text: 'Improve the description' },
    { id: 'error', score: -1, text: 'Check unavailable' },
  ], readabilityResults: [] });
});
afterEach(() => vi.restoreAllMocks());
describe('six-field analyzer API with shared worker', () => {
  it('supplies URL and width defaults and uses the Yoast rating interpreter', async () => {
    const result = await analyzeSeo(input);
    expect(mocks.analyze).toHaveBeenCalledWith(expect.objectContaining({ baseUrl: 'https://www.shanayasdrivingschool.com', permalink: 'https://www.shanayasdrivingschool.com/blog/article/', titleWidth: 220, locale: 'en_CA' }));
    expect(result.seoResults.map(item => item.rating)).toEqual(['good', 'ok', 'bad']);
    expect(result.seoResults[0].text).toBe('Useful title');
    expect(result.seoResults[2].kind).toBe('error');
    expect(result.summary).toBe('3 SEO checks and 0 readability checks');
    expect(mocks.dispose).toHaveBeenCalled();
  });
  it('disposes the worker on failure and never reports fabricated scores', async () => {
    mocks.analyze.mockRejectedValue(new Error('Worker unavailable'));
    await expect(analyzeSeo(input)).rejects.toThrow('Worker unavailable');
    expect(mocks.dispose).toHaveBeenCalled();
  });
  it('does not start analysis after cancellation', async () => {
    const controller = new AbortController(); controller.abort();
    await expect(analyzeSeo(input, { signal: controller.signal })).rejects.toMatchObject({ name: 'AbortError' });
    expect(mocks.analyze).not.toHaveBeenCalled();
  });
});
