import { HERO_MASCOT_SRC, HERO_MASCOT_SIZES, heroMascot } from "@/data/responsiveImages";
import { useId } from "react";
import { ArrowUpRight, Check } from "lucide-react";
import { Link } from "react-router-dom";
import "./HomeOffers.css";

const OfferArrow = () => <span className="offer-arrow" aria-hidden="true"><ArrowUpRight size={18} /></span>;

// Small vector objects add depth without a 3D runtime or additional image downloads.
function CarKey() {
  const id = useId().replace(/:/g, "");
  return (
    <svg className="offer-key" viewBox="0 0 180 160" fill="none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-metal`} x1="60" y1="5" x2="108" y2="79" gradientUnits="userSpaceOnUse"><stop stopColor="#fff" /><stop offset=".45" stopColor="#a9bdce" /><stop offset=".7" stopColor="#f4f8fc" /><stop offset="1" stopColor="#728ba4" /></linearGradient>
        <linearGradient id={`${id}-case`} x1="53" y1="52" x2="118" y2="140" gradientUnits="userSpaceOnUse"><stop stopColor="#526d89" /><stop offset=".5" stopColor="#223d59" /><stop offset="1" stopColor="#102237" /></linearGradient>
        <linearGradient id={`${id}-tag`} x1="115" y1="67" x2="159" y2="129" gradientUnits="userSpaceOnUse"><stop stopColor="#ffe49b" /><stop offset="1" stopColor="#efa921" /></linearGradient>
      </defs>
      <ellipse cx="96" cy="145" rx="55" ry="10" fill="#071727" opacity=".18" />
      <g transform="rotate(18 90 75)">
        <rect x="119" y="69" width="37" height="62" rx="10" fill="#b67a15" />
        <rect x="116" y="65" width="37" height="62" rx="10" fill={`url(#${id}-tag)`} />
        <circle cx="134" cy="76" r="4" fill="#9b6517" />
        <path d="M94 47C106 43 129 46 134 72" stroke={`url(#${id}-metal)`} strokeWidth="5" />
        <circle cx="82" cy="38" r="24" stroke="#7a8c9c" strokeWidth="9" />
        <circle cx="80" cy="35" r="24" stroke={`url(#${id}-metal)`} strokeWidth="8" />
        <rect x="51" y="60" width="61" height="78" rx="22" fill="#0b1a2b" />
        <rect x="47" y="55" width="61" height="78" rx="22" fill={`url(#${id}-case)`} stroke="#647c95" strokeWidth="1.5" />
        <path d="M59 68C65 61 85 60 95 67" stroke="#8ca2b9" strokeWidth="2" strokeLinecap="round" />
        <rect x="63" y="75" width="30" height="21" rx="7" fill="#182d44" stroke="#71869b" />
        <path d="M73 84v-3a5 5 0 0 1 10 0v3m-11 0h12v7H72z" stroke="#e5edf4" strokeWidth="2" strokeLinejoin="round" />
        <path d="M69 109h18" stroke="#94a9bd" strokeWidth="3" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export default function HomeOffers() {
  return (
    <section id="offers" aria-labelledby="offers-heading" className="home-offers">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="offers-heading">
          <p>Offers</p>
          <h2 id="offers-heading">Your next move.</h2>
        </div>

        <div className="offers-grid">
          <Link to="/free-trial/" aria-labelledby="offer-trial-title" className="offer-card offer-trial">
            <div className="offer-trial-copy">
              <span className="offer-eyebrow">30–60 minutes</span>
              <h3 id="offer-trial-title">Free trial<br />lesson</h3>
              <p className="offer-detail">Meet your instructor.<br />Duration confirmed with you.</p>
            </div>
            <div className="offer-ruley-stage" aria-hidden="true">
              <span className="offer-ruley-platform" />
              <img className="offer-ruley" src={HERO_MASCOT_SRC} srcSet={heroMascot.srcSet} sizes={HERO_MASCOT_SIZES} alt="" width={795} height={1200} loading="lazy" decoding="async" />
              <span className="offer-spark offer-spark-one" />
              <span className="offer-spark offer-spark-two" />
            </div>
            <span className="offer-action">Request trial <OfferArrow /></span>
          </Link>

          <Link to="/policies/49-99-road-test-readiness-assessment/" aria-labelledby="offer-readiness-title" className="offer-card offer-readiness">
            <span className="offer-eyebrow">30 minutes</span>
            <h3 id="offer-readiness-title">Road-test readiness</h3>
            <p className="offer-price">$49.99</p>
            <p className="offer-tax">CAD + applicable taxes</p>
            <p className="offer-detail">Verbal feedback · McKenzie ICBC</p>
            <span className="offer-action">View offer <OfferArrow /></span>
          </Link>

          <Link to="/lp/road-test-assessment/" aria-labelledby="offer-mock-title" className="offer-card offer-assessment">
            <div className="offer-clipboard" aria-hidden="true"><span /><Check size={23} strokeWidth={3} /><i /><i /></div>
            <span className="offer-eyebrow">90 minutes</span>
            <h3 id="offer-mock-title">Mock assessment</h3>
            <p className="offer-price">$99</p>
            <p className="offer-tax">CAD + GST</p>
            <p className="offer-detail">School car + session report</p>
            <span className="offer-action">View offer <OfferArrow /></span>
          </Link>

          <Link to="/policies/99-road-test-car-rental/" aria-labelledby="offer-rental-title" className="offer-card offer-rental">
            <div className="offer-rental-copy">
              <h3 id="offer-rental-title">Road-test car rental</h3>
              <p className="offer-rental-price"><span className="offer-price">$99</span><span className="offer-tax">CAD + taxes / attempt</span></p>
              <p className="offer-detail">90-minute lesson required: $133.50 per rental.</p>
              <p className="offer-minimum">Minimum $232.50 CAD + taxes.</p>
            </div>
            <CarKey />
            <span className="offer-action">See rental terms <OfferArrow /></span>
          </Link>
        </div>
      </div>
    </section>
  );
}
