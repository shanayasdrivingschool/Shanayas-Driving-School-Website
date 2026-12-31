import { act, fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import SeoPanel, { type SeoFields } from './SeoPanel';
import { SeoWorkerClient } from '@/lib/seo/seoWorkerClient.js';
import type { SeoAnalysis } from '@/lib/seo/types';
const fields: SeoFields = { focusKeyword: 'article', seoTitle: 'Article title', metaDescription: 'A summary', slug: 'article', canonicalPath: '', robots: 'index, follow', ogTitle: '', ogDescription: '', ogImageUrl: '', schemaType: 'Article' };
const result: SeoAnalysis = { seoScore: 70, readabilityScore: 90, inclusiveScore: null, seoResults: [{ id: 'title', score: 9, rating: 'good', text: 'Helpful title', marks: [] }], readabilityResults: [], inclusiveResults: [], related: {}, morphology: true, morphologySource: 'porter2', customMorphologyStatus: 'unavailable', morphologyWarning: '', engineVersion: '3.7.0', analyzedAt: '2026-12-30T00:00:00Z' };
const prototype = SeoWorkerClient.prototype as unknown as { execute: (input: unknown) => Promise<SeoAnalysis> };
let execute: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ measureText: () => ({ width: 220 }) } as never);
  execute = vi.spyOn(prototype, 'execute').mockResolvedValue(result);
});
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });
const wrapper = ({ children }: { children: React.ReactNode }) => <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter>{children}</MemoryRouter></QueryClientProvider>;
const selectTab = (name: string) => fireEvent.mouseDown(screen.getByRole('tab', { name: new RegExp(`^${name}$`) }), { button: 0, ctrlKey: false });

describe('shared worker SEO panel', () => {
  it('debounces input for 500ms and exposes feedback in the SEO tab', async () => {
    const props = { value: fields, onChange: vi.fn(), htmlContent: '<p>Text</p>', fallbackTitle: 'Title', loadContext: false };
    const { rerender, unmount } = render(<SeoPanel {...props} />, { wrapper });
    await act(() => vi.advanceTimersByTimeAsync(300));
    rerender(<SeoPanel {...props} value={{ ...fields, focusKeyword: 'updated' }} />);
    await act(() => vi.advanceTimersByTimeAsync(499));
    expect(execute).not.toHaveBeenCalled();
    await act(() => vi.advanceTimersByTimeAsync(1));
    expect(execute).toHaveBeenCalledTimes(1);
    expect(execute).toHaveBeenCalledWith(expect.objectContaining({ keyword: 'updated' }));
    expect(screen.getByText('Morphology: Open-Source Porter2 Stemmer Active')).toBeInTheDocument();
    expect(screen.getByText(/Proprietary Yoast morphology: unavailable/)).toBeInTheDocument();
    selectTab('SEO');
    expect(screen.getByText('Helpful title')).toBeInTheDocument();
    unmount();
  });
  it('discards obsolete worker results and cancels queued work after unmount', async () => {
    let resolveOld: (value: SeoAnalysis) => void = () => {};
    execute.mockImplementationOnce(() => new Promise(resolve => { resolveOld = resolve; }));
    const props = { value: fields, onChange: vi.fn(), htmlContent: '<p>Text</p>', fallbackTitle: 'Title', loadContext: false };
    const { rerender, unmount } = render(<SeoPanel {...props} />, { wrapper });
    await act(() => vi.advanceTimersByTimeAsync(500));
    rerender(<SeoPanel {...props} value={{ ...fields, seoTitle: 'New title' }} />);
    await act(() => vi.advanceTimersByTimeAsync(500));
    await act(async () => resolveOld({ ...result, seoScore: 11 }));
    selectTab('SEO');
    expect(screen.getByText('Helpful title')).toBeInTheDocument();
    expect(screen.queryByText(/11$/)).not.toBeInTheDocument();
    rerender(<SeoPanel {...props} value={{ ...fields, seoTitle: 'Unsaved title' }} />);
    unmount();
    await act(() => vi.advanceTimersByTimeAsync(500));
    expect(execute).toHaveBeenCalledTimes(2);
  });
  it('keeps fields editable after errors and preserves noindex and slug locking', async () => {
    execute.mockRejectedValue(new Error('Unavailable'));
    const onChange = vi.fn();
    render(<SeoPanel value={fields} onChange={onChange} htmlContent="" fallbackTitle="Title" slugLocked loadContext={false} />, { wrapper });
    expect(screen.getByLabelText('URL slug')).toBeDisabled();
    await act(() => vi.advanceTimersByTimeAsync(500));
    expect(screen.getByRole('alert')).toHaveTextContent('Saving remains available');
    expect(screen.getByLabelText('SEO title')).not.toBeDisabled();
    selectTab('Advanced');
    fireEvent.click(screen.getByLabelText('Allow search engines to show this page?'));
    expect(onChange).toHaveBeenCalledWith({ robots: 'noindex, follow' });
  });
  it('toggles real Yoast marks in a disposable preview', async () => {
    execute.mockResolvedValue({ ...result, seoResults: [{ id: 'density', score: 3, rating: 'bad', text: 'Review keyphrase density', marks: [{ original: 'Running', marked: '<yoastmark class="yoast-text-mark">Running</yoastmark>' }] }] });
    render(<SeoPanel value={fields} onChange={vi.fn()} htmlContent="<p>Running today.</p>" fallbackTitle="Title" loadContext={false} />, { wrapper });
    await act(() => vi.advanceTimersByTimeAsync(500)); selectTab('SEO');
    fireEvent.click(screen.getByRole('button', { name: 'Highlight density' }));
    expect(screen.getByText('Running').tagName).toBe('MARK');
    fireEvent.click(screen.getByRole('button', { name: 'Highlight density' }));
    expect(screen.queryByText('Highlighted article preview')).not.toBeInTheDocument();
  });
  it('opens the correct field from evidence-based guidance without changing the Yoast score', async () => {
    execute.mockResolvedValue({ ...result, seoResults: [{ id: 'metaDescriptionKeyword', score: 3, rating: 'bad', text: 'Keyphrase in meta description: Missing.', marks: [] }] });
    render(<SeoPanel value={fields} onChange={vi.fn()} htmlContent="<p>Text</p>" fallbackTitle="Title" loadContext={false} />, { wrapper });
    await act(() => vi.advanceTimersByTimeAsync(500)); selectTab('Guidance');
    expect(screen.getByText('Current content: A summary')).toBeInTheDocument();
    expect(screen.getByText(/do not alter your original Yoast score/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Review description' }));
    await act(() => vi.advanceTimersByTimeAsync(20));
    expect(screen.getByRole('tab', { name: 'Search' })).toHaveAttribute('data-state', 'active');
    expect(screen.getByLabelText('Meta description')).toHaveFocus();
    expect(execute).toHaveBeenCalledTimes(1);
  });
  it('lets a guidance action open the content editor and preserves other options when changing purpose', async () => {
    const onContentNavigate = vi.fn(), onChange = vi.fn();
    execute.mockResolvedValue({ ...result, seoResults: [{ id: 'textLength', score: 3, rating: 'bad', text: 'Text length: Short.', marks: [] }] });
    render(<SeoPanel value={fields} onChange={onChange} onContentNavigate={onContentNavigate} htmlContent="<p>Text</p>" fallbackTitle="Title" loadContext={false} />, { wrapper });
    await act(() => vi.advanceTimersByTimeAsync(500)); selectTab('Guidance');
    fireEvent.click(screen.getByRole('button', { name: 'Review content' })); expect(onContentNavigate).toHaveBeenCalledTimes(1);
    fireEvent.change(screen.getByLabelText('Guidance purpose'), { target: { value: 'profile' } });
    expect(onChange).toHaveBeenCalledWith({ seoOptions: expect.objectContaining({ guidanceType: 'profile', relatedKeyphrases: [], cornerstone: false }) });
  });
  it('rejects incompatible JSON without disabling the active stemmer', async () => {
    render(<SeoPanel value={fields} onChange={vi.fn()} htmlContent="<p>Text</p>" fallbackTitle="Title" loadContext={false} />, { wrapper });
    await act(() => vi.advanceTimersByTimeAsync(500));
    const file = new File(['{}'], 'invalid.json', { type: 'application/json' });
    Object.defineProperty(file, 'text', { value: async () => '{}' });
    await act(async () => fireEvent.change(screen.getByLabelText('Load custom morphology JSON'), { target: { files: [file] } }));
    expect(screen.getByRole('alert')).toHaveTextContent('compatible Yoast English');
    expect(screen.getByText('Morphology: Open-Source Porter2 Stemmer Active')).toBeInTheDocument();
  });
});
