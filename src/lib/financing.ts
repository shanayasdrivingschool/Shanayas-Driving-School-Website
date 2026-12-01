/** Display preferences only. Stripe decides which enabled methods an order is eligible for. */
export const FINANCING_PAYMENT_METHODS = ["klarna", "afterpay_clearpay"] as const;

export const FINANCING_DESCRIPTION =
  "Explore pay-over-time options with Klarna and Afterpay when available for your purchase at checkout.";

export const FINANCING_TERMS =
  "Subject to eligibility and provider approval. Repayment schedules, interest and any fees depend on the plan shown before you accept.";
