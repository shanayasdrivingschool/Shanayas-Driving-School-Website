import { describe, it, expect, vi, beforeEach } from 'vitest';
import { saveRenderedCapture } from './api';
import type { SeoDocument } from './types';
import type { RenderedCapture } from './capture';
const { client, query } = vi.hoisted(() => {
  const query = { select: vi.fn(), eq: vi.fn(), single: vi.fn(), update: vi.fn() };
  return { query, client: { from: vi.fn() } };
});
vi.mock('@/lib/seoAccess', () => ({ requireBlogEditorUser: async () => ({ client }) }));
const page = { id: 'page-id', kind: 'page', title: 'Original', html: 'Old body', updatedAt: 'revision-1', seoTitle: 'Private SEO title', publishedFields: { title: 'Original', html: 'Old body', seoTitle: 'Published title' } } as SeoDocument;
const captured: RenderedCapture = { title: 'Rendered heading', html: '<h1>Rendered heading</h1><p>Rendered body.</p>', seoTitle: 'Observed title', description: 'Observed description', robots: 'index, follow', canonical: '/page/', capture: { source: 'rendered', capturedAt: '2026-12-31', origin: 'http://localhost:8080', words: 4, images: 0, links: 0 } };
beforeEach(() => {
  vi.clearAllMocks(); client.from.mockReturnValue(query); query.eq.mockReturnValue(query); query.select.mockReturnValue(query); query.update.mockReturnValue(query);
});
describe('capture persistence', () => {
  it('updates the analysis body and provenance without overwriting draft or published metadata', async () => {
    query.single.mockResolvedValueOnce({ data: { source_fields: { seoTitle: 'Source title', robots: 'noindex, follow' } } }).mockResolvedValueOnce({ data: { updated_at: 'revision-2' } });
    const updated = await saveRenderedCapture(page, captured);
    expect(query.update).toHaveBeenCalledWith({ html: captured.html, title: captured.title, source_fields: { seoTitle: 'Source title', robots: 'noindex, follow', _capture: captured.capture } });
    expect(query.eq).toHaveBeenCalledWith('updated_at', 'revision-1');
    expect(updated).toMatchObject({ seoTitle: 'Private SEO title', updatedAt: 'revision-2', publishedFields: { seoTitle: 'Published title', html: captured.html } });
  });
  it('stops if another editor changed the record before capture finished', async () => {
    query.single.mockResolvedValueOnce({ data: null, error: { message: 'No matching version' } });
    await expect(saveRenderedCapture(page, captured)).rejects.toThrow('Reload'); expect(query.update).not.toHaveBeenCalled();
  });
  it('surfaces an optimistic-write conflict without reporting a successful refresh', async () => {
    query.single.mockResolvedValueOnce({ data: { source_fields: {} } }).mockResolvedValueOnce({ data: null, error: new Error('Concurrent update') });
    await expect(saveRenderedCapture(page, captured)).rejects.toThrow('Concurrent update');
  });
});
