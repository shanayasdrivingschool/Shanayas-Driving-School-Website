import { useState } from "react";
import { ArrowLeft, ArrowRight, Star } from "lucide-react";
import { freeTrialPage } from "@/data/freeTrialPage";

export default function FreeTrialReviews() {
  const [index, setIndex] = useState(0);
  const reviews = freeTrialPage.reviews;
  const review = reviews[index];
  const move = (direction: number) => setIndex(current => (current + direction + reviews.length) % reviews.length);
  return (
    <section id="trial-reviews" className="trial-opening-reviews" aria-label="Selected five-star reviews" aria-roledescription="carousel">
      <div className="trial-review-top"><p>Selected five-star Google reviews</p><span role="img" aria-label="5 out of 5 stars">{Array.from({ length: 5 }, (_, star) => <Star key={star} size={16} fill="currentColor" aria-hidden="true" />)}</span></div>
      <div className="trial-review-quote" aria-live="polite" aria-atomic="true">
        <blockquote>“{review.quote}”</blockquote>
        <a href={review.reviewUrl} target="_blank" rel="noopener noreferrer" aria-label={`Read ${review.name}’s full Google review`}>{review.name} · Read review</a>
      </div>
      <div className="trial-review-bottom"><p>Individual experiences; results vary.</p><div><button type="button" onClick={() => move(-1)} aria-label="Previous review"><ArrowLeft size={18} /></button><span aria-label={`Review ${index + 1} of ${reviews.length}`}>{index + 1} / {reviews.length}</span><button type="button" onClick={() => move(1)} aria-label="Next review"><ArrowRight size={18} /></button></div></div>
    </section>
  );
}
