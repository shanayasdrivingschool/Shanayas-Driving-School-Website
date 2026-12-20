import { useEffect, useId, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { vehiclePhotos } from "@/data/vehiclePhotos";

const arrowClass = "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-300 text-[#1d52a1] hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200 disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-300";

type GalleryLabels = { carTitle: string; carHint: string; previous: string; next: string; choose: string; photo: string; photoAlt: string; carousel: string; show: string };
export default function VehicleGallery({ headingLevel: Heading = "h3", priority = false, labels, direction = "ltr" }: { headingLevel?: "h2" | "h3"; priority?: boolean; labels?: GalleryLabels; direction?: "ltr" | "rtl" }) {
  const id = useId();
  const photosId = `${id}-car-photos`;
  const hintId = `${id}-car-hint`;
  const [viewportRef, api] = useEmblaCarousel({ align: "start", loop: false });
  const [selected, setSelected] = useState(0);
  const [canPrevious, setCanPrevious] = useState(false);
  const [canNext, setCanNext] = useState(false);

  useEffect(() => {
    if (!api) return;
    const sync = () => {
      setSelected(api.selectedScrollSnap());
      setCanPrevious(api.canScrollPrev());
      setCanNext(api.canScrollNext());
    };
    sync();
    api.on("select", sync).on("reInit", sync);
    return () => { api.off("select", sync).off("reInit", sync); };
  }, [api]);

  const scrollTo = (index: number) => api?.scrollTo(Math.max(0, Math.min(vehiclePhotos.length - 1, index)), window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  return (
    <div data-vehicle-gallery dir="ltr" role="region" aria-roledescription={labels?.carousel ?? "carousel"} aria-label={labels?.carTitle ?? "Our training car"} className="min-w-0 w-full text-slate-900" onKeyDown={(event) => {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        scrollTo(selected + (event.key === "ArrowLeft" ? -1 : 1));
      }
    }}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <div dir={direction}>
          <Heading id="training-car" className="text-xl font-bold text-[#0B1A33]">{labels?.carTitle ?? "Our training car"}</Heading>
          <p id={hintId} className="mt-1 text-sm text-slate-600">{labels?.carHint ?? "Swipe or use the arrows"}</p>
        </div>
        <div className="flex gap-2">
          <button type="button" aria-label={labels?.previous ?? "Previous car photo"} aria-controls={photosId} disabled={!canPrevious} onClick={() => scrollTo(selected - 1)} className={arrowClass}><ArrowLeft className="h-5 w-5" aria-hidden="true" /></button>
          <button type="button" aria-label={labels?.next ?? "Next car photo"} aria-controls={photosId} disabled={!canNext} onClick={() => scrollTo(selected + 1)} className={arrowClass}><ArrowRight className="h-5 w-5" aria-hidden="true" /></button>
        </div>
      </div>
      <div ref={viewportRef} id={photosId} tabIndex={0} aria-describedby={hintId} className="overflow-hidden rounded-2xl bg-slate-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200">
        <div className="flex touch-pan-y">
          {vehiclePhotos.map((photo, index) => (
            <div key={photo.id} role="group" aria-roledescription={labels?.photo ?? "slide"} aria-label={labels ? `${labels.photo} ${index + 1} / ${vehiclePhotos.length}` : `Car photo ${index + 1} of ${vehiclePhotos.length}`} className="min-w-0 shrink-0 grow-0 basis-full">
              <img src={photo.src} srcSet={photo.srcSet} sizes="(min-width: 1024px) 736px, (min-width: 640px) calc(100vw - 48px), calc(100vw - 32px)" alt={labels?.photoAlt ?? photo.alt} width={photo.width} height={photo.height} loading={priority && index === 0 ? "eager" : "lazy"} decoding="async" draggable={false} className="aspect-[4/3] w-full object-contain" />
            </div>
          ))}
        </div>
      </div>
      <div className="mt-2 flex items-center justify-between gap-3">
        <p role="status" aria-live="polite" aria-atomic="true" className="text-sm tabular-nums text-slate-600">{labels ? `${labels.photo} ${selected + 1} / ${vehiclePhotos.length}` : `Photo ${selected + 1} of ${vehiclePhotos.length}`}</p>
        <div className="flex" aria-label={labels?.choose ?? "Choose a car photo"}>
          {vehiclePhotos.map((photo, index) => (
            <button key={photo.id} type="button" aria-label={labels ? `${labels.show} ${index + 1}` : `Show car photo ${index + 1}`} aria-current={selected === index ? "true" : undefined} aria-controls={photosId} onClick={() => scrollTo(index)} className="flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200">
              <span className={`h-2 rounded-full ${selected === index ? "w-5 bg-[#1d52a1]" : "w-2 bg-slate-300"}`} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function VehicleGallerySection() {
  return <section className="bg-white px-4 py-12 sm:px-6 sm:py-16"><div className="mx-auto max-w-3xl"><VehicleGallery headingLevel="h2" /></div></section>;
}
