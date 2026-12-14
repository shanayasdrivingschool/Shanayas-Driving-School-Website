export const BRANCH_PHONE = "250-542-3673";
export const BRANCH_TEL = "tel:+12505423673";
export const BRANCH_EMAIL = "book@drivingschoolbc.ca";
export const BRANCH_HOURS = "9:00 AM–9:00 PM, Monday to Sunday";

export const branchContactLocations = [
  {
    id: "langford", label: "Langford Location (Westshore)", footerLabel: "Langford Location",
    path: "/locations/langford/", street: "Unit 124, 2770 Leigh Rd", city: "Langford", postalCode: "V9B 4G1",
    mapUrl: "https://maps.app.goo.gl/dAwuQFZEFyyi8jt17",
  },
  {
    id: "victoria-james-bay", label: "Victoria Location (James Bay)", footerLabel: "Victoria Location",
    path: "/locations/victoria-james-bay/", street: "503 Niagara St", city: "Victoria", postalCode: "V8V 2G4",
    mapUrl: "https://maps.app.goo.gl/vF3YEBfLAFXMs7hc6",
  },
] as const;
