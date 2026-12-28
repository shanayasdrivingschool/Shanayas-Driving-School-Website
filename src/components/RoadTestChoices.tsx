import { Link } from "react-router-dom";
import { roadTestLocationOptions } from "@/data/serviceLocations";
import { formatCad, roadTestQuote, roadTestServices, type RoadTestServiceId } from "@/lib/roadTestBooking";

export default function RoadTestChoices({ locationId, onLocationChange, onChoose }: {
  locationId: string; onLocationChange: (id: string) => void;
  onChoose: (id: RoadTestServiceId, trigger: HTMLButtonElement) => void;
}) {
  const href = (id: string) => `/courses/${id}/${locationId ? `?location=${encodeURIComponent(locationId)}` : ""}`;
  return <section aria-label="Choose road-test support" className="mt-5 text-slate-900">
    <label htmlFor="road-test-area" className="block text-sm font-semibold text-white">Your lesson or pickup area
      <select id="road-test-area" value={locationId} onChange={event => onLocationChange(event.target.value)} className="mt-2 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-base text-slate-900">
        <option value="">Select your area for a quote</option>{roadTestLocationOptions.map(l => <option value={l.id} key={l.id}>{l.name}</option>)}
      </select>
    </label>
    <div className="mt-4 grid gap-3 sm:grid-cols-2">
      {roadTestServices.slice(0, 2).map(service => {
        const quote = roadTestQuote(service.id, locationId, 60);
        const mock90 = service.id === "mock-test-evaluation" ? roadTestQuote(service.id, locationId, 90) : null;
        return <article key={service.id} className="flex flex-col rounded-2xl bg-white p-4">
          <h2 className="text-lg font-black">{service.name}</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{service.description}</p>
          {quote ? <div className="mt-3 text-sm font-semibold">
            <p>{service.id === "mock-test-evaluation" ? "60 minutes: " : ""}{formatCad(quote.subtotal)} + GST</p>
            {mock90 && <p className="mt-1">90 minutes: {formatCad(mock90.subtotal)} + GST</p>}
          </div> : <p className="mt-3 text-sm text-slate-600">{locationId === "saanich" ? "Request a Saanich quote and pickup confirmation." : "Select your area above to see prices."}</p>}
          <button type="button" onClick={event => onChoose(service.id, event.currentTarget)} className="mt-4 min-h-12 rounded-full bg-[#C91F24] px-4 py-3 text-sm font-bold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">{service.action}</button>
          <Link to={href(service.id)} className="mt-2 inline-flex min-h-11 items-center justify-center text-sm font-semibold text-[#1d52a1] underline underline-offset-4">Course details and booking</Link>
        </article>;
      })}
    </div>
    <div className="mt-3 rounded-xl bg-white p-4 text-sm">
      <h2 className="font-bold">Just need a preparation lesson?</h2>
      {roadTestQuote("road-test-prep-course", locationId, 90) && <p className="mt-1">90 minutes: {formatCad(roadTestQuote("road-test-prep-course", locationId, 90)!.subtotal)} + GST</p>}
      <div className="mt-1 flex flex-wrap gap-x-4"><button type="button" onClick={event => onChoose("road-test-prep-course", event.currentTarget)} className="min-h-11 font-bold text-[#1d52a1] underline underline-offset-4">Request a preparation lesson</button><Link to={href("road-test-prep-course")} className="inline-flex min-h-11 items-center text-[#1d52a1] underline underline-offset-4">Lesson details and booking</Link></div>
    </div>
    <p className="mt-3 text-xs leading-relaxed text-white/80">No payment to enquire. We confirm availability before you book. You book your ICBC test separately; no pass is guaranteed.</p>
  </section>;
}
