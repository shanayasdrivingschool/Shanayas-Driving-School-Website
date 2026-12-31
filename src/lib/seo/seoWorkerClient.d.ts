import type { SeoAnalysisInput, SeoAnalysis } from './types';
export class SeoWorkerClient {
  constructor(options?: { debounceMs?: number; timeoutMs?: number; morphologyUrl?: string; morphologyData?: unknown });
  analyze(input: SeoAnalysisInput): Promise<SeoAnalysis>;
  dispose(): void;
}
