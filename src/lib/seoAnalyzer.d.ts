import type { SeoAnalysisInput as WorkerInput } from './seo/types';
export type SeoResult = { id: string; score: number; rating: 'good' | 'ok' | 'bad'; kind: string; text: string };
export type SeoAnalysis = {
  seoScore: number | null; readabilityScore: number | null;
  seoResults: SeoResult[]; readabilityResults: SeoResult[]; summary: string;
};
export type SeoAnalysisInput = Omit<WorkerInput, 'baseUrl' | 'permalink'> & Partial<Pick<WorkerInput, 'baseUrl' | 'permalink'>>;
export function analyzeSeo(input: SeoAnalysisInput, options?: { signal?: AbortSignal }): Promise<SeoAnalysis>;
export function measureSeoTitle(title: string, font?: string): number;
