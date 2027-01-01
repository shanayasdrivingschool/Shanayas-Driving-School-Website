import { enquiryHref } from "@/lib/bookingNavigation";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { NavigationLink as Link } from "@/components/navigation/NavigationLink";
import "./HomeOffers.css";

const offers = [
  {
    id: "trial",
    title: "Free trial lesson",
    href: "/free-trial/#trial-booking-title",
    price: "$0.00",
    image: "trial-natural",
    imageWidth: 1448,
    imageHeight: 1086,
  },
  {
    id: "readiness",
    title: "Mock test",
    href: enquiryHref("mock-test-promotion"),
    price: "$49.99",
    image: "mock-test-natural",
    imageWidth: 1448,
    imageHeight: 1086,
  },
  {
    id: "assessment",
    title: "Road-test assessment",
    href: "/lp/road-test-assessment/",
    price: "$99",
    image: "assessment-natural",
    imageWidth: 1448,
    imageHeight: 1086,
  },
  {
    id: "rental",
    title: "Road-test car rental",
    href: "/road-test-vehicle?enquiry=rental-promotion#car-availability",
    price: "$99",
    image: "rental-natural",
    imageWidth: 1448,
    imageHeight: 1086,
  },
  {
    id: "instalments",
    title: "Instalment options",
    href: "/payment-plan-options/",
    highlight: "Pay over time",
    image: "instalments",
    imageWidth: 1448,
    imageHeight: 1086,
  },
  {
    id: "heroes",
    title: "Heroes discount",
    href: "/driving-lesson-discounts-victoria/",
    highlight: "Fire & police",
    image: "heroes",
    imageWidth: 1448,
    imageHeight: 1086,
  },
];

export default function HomeOffers() {
  const carouselRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ start: 0, visible: 4 });

  useEffect(() => {
    const carousel = carouselRef.current;
    if (!carousel) return;

    const updatePosition = () => {
      const cards = Array.from(carousel.children) as HTMLElement[];
      const step = cards[1].offsetLeft - cards[0].offsetLeft;
      const visible = Number(getComputedStyle(carousel).getPropertyValue("--offers-visible"));
      const start = Math.max(0, Math.min(offers.length - visible, Math.round(carousel.scrollLeft / step)));
      setPosition((previous) => previous.start === start && previous.visible === visible ? previous : { start, visible });
    };

    updatePosition();
    carousel.addEventListener("scroll", updatePosition, { passive: true });
    const observer = new ResizeObserver(updatePosition);
    observer.observe(carousel);
    return () => {
      carousel.removeEventListener("scroll", updatePosition);
      observer.disconnect();
    };
  }, []);

  const goToOffer = (index: number) => {
    const carousel = carouselRef.current;
    if (!carousel) return;
    const next = Math.max(0, Math.min(offers.length - position.visible, index));
    const cards = Array.from(carousel.children) as HTMLElement[];
    carousel.scrollTo({ left: cards[next].offsetLeft - cards[0].offsetLeft });
  };

  return (
    <section id="offers" aria-labelledby="offers-heading" className="home-offers">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="offers-heading">
          <p className="responsive-section-label text-center font-black text-gray-300/80">Promo Offers</p>
          <h2 id="offers-heading" className="responsive-section-title text-center font-black text-[#1d52a1]">Don't miss them</h2>
          <p className="mx-auto mt-3 max-w-3xl text-center text-base text-slate-600 sm:text-lg">
            Explore driving lesson offers, road-test preparation, flexible payment options and more. Find the right fit for you.
          </p>
        </div>

        <div
          id="offers-carousel"
          ref={carouselRef}
          className="offers-grid"
          role="region"
          aria-roledescription="carousel"
          aria-label="Promotional offers"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.target !== event.currentTarget) return;
            const targets: Record<string, number> = {
              ArrowLeft: position.start - 1,
              ArrowRight: position.start + 1,
              Home: 0,
              End: offers.length - position.visible,
            };
            if (event.key in targets) {
              event.preventDefault();
              goToOffer(targets[event.key]);
            }
          }}
        >
          {offers.map((offer) => (
            <article key={offer.id} className={`offer-card offer-${offer.id}`}><Link
              placement="promotion"
              to={offer.href}
              aria-labelledby={`offer-${offer.id}-action offer-${offer.id}-title`}
              className="flex flex-1 flex-col"
            >
              <div className="offer-copy">
                <h3 id={`offer-${offer.id}-title`}>{offer.title}</h3>
                <div className="offer-pricing">
                  <p className={`offer-price${offer.price ? "" : " offer-highlight"}`}>{offer.price ?? offer.highlight}</p>
                </div>
                <span className="offer-action">
                  <span id={`offer-${offer.id}-action`}>{offer.id === "instalments" ? "View Payment Plans" : offer.id === "heroes" ? "Check Eligibility" : offer.id === "rental" ? "Check Availability" : "Book now"}</span>
                  <ArrowUpRight size={20} aria-hidden="true" />
                </span>
              </div>
              {/* Generated promotional scenes, not actual students or testimonials. */}
              <div className="offer-photo" aria-hidden="true">
                <picture>
                  <source
                    type="image/avif"
                    srcSet={`/offers/${offer.image}-optimized-320.avif 320w, /offers/${offer.image}-optimized-480.avif 480w, /offers/${offer.image}-optimized-640.avif 640w, /offers/${offer.image}-optimized-800.avif 800w`}
                    sizes="(min-width: 1100px) 300px, (min-width: 640px) 50vw, 100vw"
                  />
                  <img
                    src={`/offers/${offer.image}-optimized-480.webp`}
                    srcSet={`/offers/${offer.image}-optimized-320.webp 320w, /offers/${offer.image}-optimized-480.webp 480w, /offers/${offer.image}-optimized-640.webp 640w, /offers/${offer.image}-optimized-800.webp 800w`}
                    sizes="(min-width: 1100px) 300px, (min-width: 640px) 50vw, 100vw"
                    alt=""
                    width={offer.imageWidth}
                    height={offer.imageHeight}
                    loading="lazy"
                    decoding="async"
                  />
                </picture>
              </div>
            </Link>{["readiness", "rental"].includes(offer.id) && <Link to={offer.id === "rental" ? "/policies/99-road-test-car-rental" : "/policies/49-99-road-test-readiness-assessment"} className="flex min-h-11 items-center justify-center px-4 text-sm font-semibold underline">Offer terms and eligibility</Link>}</article>
          ))}
        </div>
        <div className="offers-controls">
          <button type="button" className="offers-control" aria-label="Previous offers" aria-controls="offers-carousel" disabled={position.start === 0} onClick={() => goToOffer(position.start - 1)}>
            <ChevronLeft size={22} aria-hidden="true" />
          </button>
          <span className="offers-position" aria-live="polite" aria-atomic="true">
            {position.start + 1}–{Math.min(position.start + position.visible, offers.length)} of {offers.length}
          </span>
          <button type="button" className="offers-control" aria-label="Next offers" aria-controls="offers-carousel" disabled={position.start >= offers.length - position.visible} onClick={() => goToOffer(position.start + 1)}>
            <ChevronRight size={22} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
