import { useEffect, useRef, useState } from 'react';
import { captureRenderedPage } from '@/lib/seo/capture';
import { saveRenderedCapture } from '@/lib/seo/api';
import type { SeoDocument } from '@/lib/seo/types';
import { Button } from '@/components/ui/button';

export default function RenderedCaptureButton({ documents, onSaved, onBusy, disabled = false }: {
  documents: SeoDocument[]; onSaved: (docs: SeoDocument[]) => void; onBusy?: (busy: boolean) => void; disabled?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [failures, setFailures] = useState<string[]>([]);
  const abort = useRef<AbortController>();
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; abort.current?.abort(); }; }, []);
  async function run() {
    if (abort.current) return;
    const pages = documents.filter(doc => doc.kind === 'page');
    const updated: SeoDocument[] = [], errors: string[] = [];
    const controller = new AbortController();
    abort.current = controller; setBusy(true); onBusy?.(true); setFailures([]);
    try {
      for (const [index, page] of pages.entries()) {
        if (controller.signal.aborted) break;
        setMessage(`Capturing ${index + 1}/${pages.length}: ${page.title}`);
        try {
          const captured = await captureRenderedPage(page.path, { signal: controller.signal });
          if (controller.signal.aborted) break;
          updated.push(await saveRenderedCapture(page, captured));
        } catch (error) {
          if (controller.signal.aborted) break;
          errors.push(`${page.path}: ${error instanceof Error ? error.message : 'Capture failed'}`);
        }
      }
    } finally {
      abort.current = undefined;
      if (mounted.current) {
        setBusy(false); onBusy?.(false); setFailures(errors);
        if (updated.length) onSaved(updated);
        setMessage(`${controller.signal.aborted ? 'Stopped. ' : ''}Refreshed ${updated.length} pages; ${errors.length} failed. Run analysis to update scores. Existing content is kept on failure.`);
      }
    }
  }
  return <div className="space-y-1">
    <div className="flex gap-2"><Button data-seo-capture type="button" variant="outline" disabled={disabled || busy || !documents.some(doc => doc.kind === 'page')} onClick={() => void run()}>Refresh rendered content</Button>{busy && <Button type="button" variant="outline" onClick={() => abort.current?.abort()}>Stop capture</Button>}</div>
    <p role="status" className="text-xs text-slate-600">{message}</p>
    {!!failures.length && <details className="max-w-xl text-xs text-red-700"><summary>View capture failures ({failures.length})</summary><ul>{failures.map(failure => <li key={failure} className="mt-1 break-words">{failure}</li>)}</ul></details>}
  </div>;
}
