/** Stable, readable fragment names for known section/card titles. */
export const headingAnchor = (prefix: string, text: string) => `${prefix}-${text.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
