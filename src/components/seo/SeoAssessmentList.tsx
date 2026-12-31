import { Eye, EyeOff } from 'lucide-react';
import { safeFeedback } from '@/lib/seo/markers';
import type { SeoResult, SeoMark } from '@/lib/seo/types';

export default function SeoAssessmentList({ results, active, onHighlight }: { results: SeoResult[]; active: string; onHighlight: (id: string, marks: SeoMark[]) => void }) {
  const groups = [['bad', 'Problems'], ['ok', 'Improvements'], ['good', 'Good results'], ['unavailable', 'Unavailable checks']] as const;
  return <div className="space-y-2">{groups.map(([rating, label]) => {
    const items = results.filter(result => result.rating === rating);
    return items.length > 0 && <details key={rating} open={rating !== 'good'} className="rounded-lg border border-slate-200 p-3">
      <summary className="cursor-pointer text-sm font-semibold">{label} <span className="text-slate-500">({items.length})</span></summary>
      <ul className="mt-3 space-y-4">{items.map(result => <li key={result.id} className="flex gap-2 text-sm leading-relaxed">
        <span className={`mt-1 shrink-0 ${rating === 'good' ? 'text-emerald-600' : rating === 'ok' ? 'text-amber-600' : rating === 'bad' ? 'text-red-600' : 'text-slate-400'}`} aria-hidden="true">●</span>
        <div className="min-w-0 flex-1 [&_a]:text-blue-700 [&_a]:underline" dangerouslySetInnerHTML={{ __html: safeFeedback(result.text) }} />
        {result.marks.length > 0 && <button type="button" className="self-start rounded p-1.5 hover:bg-blue-50 focus-visible:ring-2" aria-label={`Highlight ${result.id}`} aria-pressed={active === result.id} onClick={() => onHighlight(result.id, result.marks)}>{active === result.id ? <EyeOff size={17} /> : <Eye size={17} />}</button>}
      </li>)}</ul>
    </details>;
  })}{!results.length && <p className="text-sm text-slate-500">No assessment results available.</p>}</div>;
}
