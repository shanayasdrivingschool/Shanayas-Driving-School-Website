import { scoreRating } from '@/lib/seo/model';
const labels = { good: 'Good', ok: 'OK', bad: 'Needs improvement', unavailable: 'Not available' };
const scoreColours = { good: 'bg-emerald-100 text-emerald-800', ok: 'bg-amber-100 text-amber-900', bad: 'bg-red-100 text-red-800', unavailable: 'bg-slate-100 text-slate-600' };
export default function SeoScore({ score, label = '', unavailableLabel = 'Not available' }: { score?: number | null; label?: string; unavailableLabel?: string }) {
  const rating = scoreRating(score);
  return <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${scoreColours[rating]}`}>
    <span aria-hidden="true">●</span>{label && `${label}: `}{rating === 'unavailable' ? unavailableLabel : labels[rating]}{score != null && score >= 0 ? ` · ${score}` : ''}
  </span>;
}
