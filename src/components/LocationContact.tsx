import { BRANCH_EMAIL, BRANCH_HOURS, BRANCH_PHONE, BRANCH_TEL } from "@/data/branchContactInfo";
import type { BranchLocation } from "@/data/branchLocations";

type LocationDetails = Pick<BranchLocation, "id" | "footerLabel" | "path" | "street" | "city" | "postalCode" | "mapUrl">;

/** Owner's shared display order: location, address, hours, phone, email. */
export default function LocationContact({ branch, heading: Heading = "h3", className = "", onCall, headingId }: {
  branch: LocationDetails;
  heading?: "h2" | "h3";
  className?: string;
  onCall?: () => void;
  headingId?: string;
}) {
  return <section data-location-contact={branch.id} className={`min-w-0 text-left ${className}`}>
    <Heading id={headingId} className="text-xl font-bold"><a href={branch.path} className="underline underline-offset-4">{branch.footerLabel}:</a></Heading>
    <address className="mt-3 not-italic leading-relaxed">
      <a href={branch.mapUrl} target="_blank" rel="noopener noreferrer" aria-label={`Directions to ${branch.footerLabel}`}>
        {branch.street}<br />{branch.city}, BC {branch.postalCode}<br />Canada
      </a>
    </address>
    <p className="mt-3 leading-relaxed">{BRANCH_HOURS}</p>
    <p className="mt-3"><a href={BRANCH_TEL} onClick={onCall} className="underline underline-offset-4">{BRANCH_PHONE}</a></p>
    <p className="mt-2"><a href={`mailto:${BRANCH_EMAIL}`} className="break-words underline underline-offset-4">{BRANCH_EMAIL}</a></p>
  </section>;
}
