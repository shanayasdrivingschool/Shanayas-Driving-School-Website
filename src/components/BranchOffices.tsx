import { branchLocations } from "virtual:site-summaries";
import LocationContact from "@/components/LocationContact";

export default function BranchOffices() {
  return <nav aria-label="Our Greater Victoria locations" className="branch-offices grid self-start gap-8 sm:grid-cols-2 xl:col-span-2">
    {branchLocations.map(branch => <LocationContact key={branch.id} branch={branch} headingId={`footer-${branch.id}`} heading="h2" className="text-sm text-white" />)}
  </nav>;
}
