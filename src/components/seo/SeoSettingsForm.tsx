import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { saveSeoSettings } from '@/lib/seo/api';
import type { SeoSettings } from '@/lib/seo/types';
export default function SeoSettingsForm({ initial, updatedAt, onSaved }: { initial: SeoSettings; updatedAt: string; onSaved: () => void }) {
  const [settings, setSettings] = useState(initial); const [saving, setSaving] = useState(false); const [message, setMessage] = useState('');
  const change = (patch: Partial<SeoSettings>) => setSettings(current => ({ ...current, ...patch }));
  const field = (label: string, key: keyof SeoSettings) => <label className="block space-y-1 text-sm font-medium"><span>{label}</span><Input value={String(settings[key])} onChange={e => change({ [key]: e.target.value })} /></label>;
  return <form className="grid max-w-4xl gap-5 rounded-xl border bg-white p-5 md:grid-cols-2" onSubmit={async e => {
    e.preventDefault(); setSaving(true); setMessage('');
    try { await saveSeoSettings(settings, updatedAt); setMessage('Defaults saved. They are applied when content is next published.'); onSaved(); }
    catch (reason) { setMessage(reason instanceof Error ? reason.message : 'Save failed.'); } finally { setSaving(false); }
  }}>
    <div className="md:col-span-2"><h2 className="text-lg font-bold">Site defaults</h2><p className="text-sm text-slate-500">Templates are resolved at publication. Existing published metadata stays stable until republished.</p></div>
    {field('Site name','siteName')}{field('Site URL (HTTPS)','siteUrl')}{field('Default title template','titleTemplate')}
    <label className="space-y-1 text-sm font-medium">Separator<select className="block w-full rounded border p-2" value={settings.separator} onChange={e => change({ separator: e.target.value })}>{['|','-','•','»'].map(value => <option key={value}>{value}</option>)}</select></label>
    <label className="space-y-1 text-sm font-medium">Knowledge graph identity<select className="block w-full rounded border p-2" value={settings.identityType} onChange={e => change({ identityType: e.target.value as SeoSettings['identityType'] })}><option>Organization</option><option>Person</option></select></label>
    {field('Organization or person name','identityName')}{field('Logo URL','logoUrl')}{field('Fallback Open Graph image URL','defaultOgImage')}
    <label className="space-y-1 text-sm font-medium md:col-span-2">Social profile URLs (one per line)<Textarea rows={4} value={settings.socialProfiles.join('\n')} onChange={e => change({ socialProfiles: e.target.value.split('\n') })} /></label>
    <div className="md:col-span-2"><Button disabled={saving}>{saving ? 'Saving…' : 'Save site defaults'}</Button><p role="status" className="mt-2 text-sm">{message}</p></div>
  </form>;
}
