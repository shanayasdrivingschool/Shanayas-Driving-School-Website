import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { callbackDay,callbackDateTime,getAdminCallbacks } from "@/lib/callbackScheduler";
import { adminSurfaceClassName } from "@/components/admin/styles";
export default function CallbackAgenda() {
  const today=callbackDay(new Date().toISOString());
  const end=callbackDay(new Date(Date.now()+7*86400000).toISOString());
  const query=useQuery({queryKey:["admin-callbacks",today,end,"scheduled"],queryFn:()=>getAdminCallbacks(today,end,"scheduled"),refetchInterval:30_000});
  const upcoming=query.data?.filter(b=>new Date(b.ends_at).getTime()>Date.now())??[];
  return <section className={adminSurfaceClassName} aria-label="Upcoming callbacks"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-medium">Upcoming callbacks {query.data && <span className="text-slate-500">({upcoming.length} in the next 7 days)</span>}</h2><Link to="/admin/callbacks" className="min-h-11 content-center text-sm font-semibold text-blue-700 underline">Manage all callbacks</Link></div>
    {query.isPending ? <p role="status">Loading callbacks…</p> : query.isError ? <div role="alert"><p>{query.error.message}</p><button onClick={()=>void query.refetch()} className="min-h-11 underline">Retry</button></div> : !upcoming.length ? <p className="mt-3 text-sm text-slate-500">No upcoming callbacks in the next seven days.</p> : <ul className="mt-3 divide-y">{upcoming.slice(0,5).map(b=><li key={b.id} className="flex flex-wrap items-center justify-between gap-2 py-3"><div><p className="font-semibold">{b.leads?.full_name||"Lead"}</p><p className="text-sm text-slate-600">{callbackDateTime(b.starts_at)}</p></div><a href={`tel:${b.leads?.phone?.replace(/[^+\d]/g,"")}`} className="min-h-11 content-center text-blue-700 underline">{b.leads?.phone}</a></li>)}</ul>}
  </section>;
}
