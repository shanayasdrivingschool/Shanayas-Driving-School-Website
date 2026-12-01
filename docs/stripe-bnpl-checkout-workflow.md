# Stripe BNPL Checkout Workflow

This checkout uses one Stripe `PaymentElement` for all supported methods:

- `card`
- `klarna`
- `afterpay_clearpay`

The customer stays in the same checkout UI. Stripe shows only the methods that are eligible for the current order.

## Customer flow

1. The customer reaches checkout and fills billing details.
2. The frontend creates or refreshes a Stripe `PaymentIntent`.
3. Stripe renders the `PaymentElement`.
4. The customer chooses `card`, `klarna`, or `afterpay_clearpay`.
5. If the customer chooses a BNPL option, Stripe opens the provider approval step and redirects back to the configured `return_url`.
6. The success page reads the Stripe result for customer-facing confirmation.
7. The success page also calls `sync-payment-status`, which verifies the PaymentIntent with Stripe and repairs the order if the webhook is delayed. The signed webhook remains the normal source of truth.

If an older order is still awaiting payment, an administrator can use **Sync payment** on the order row. The same endpoint retrieves the PaymentIntent from Stripe and only applies a paid state when Stripe reports `succeeded`.

## Best practices in this implementation

- Keep one checkout form. Do not split card and BNPL into separate pages.
- Keep `automatic_payment_methods` enabled on the `PaymentIntent`.
- Do not set a top-level `payment_method_types` array for the full-payment flow.
- Keep `shipping` populated on the `PaymentIntent`.
- Keep `currency` aligned with your Stripe account and supported payment methods.
- Keep `return_url` on `stripe.confirmPayment`.
- Keep card enabled as the fallback option.
- Use the webhook, not the frontend, as the final source of payment status and method used.

## Payment method visibility rules

Stripe decides whether `klarna` and `afterpay_clearpay` appear based on eligibility, including:

- order amount
- currency
- customer country
- business country
- payment method availability in the current Stripe mode

If one or both BNPL methods do not appear for a customer, that does not automatically mean the integration is broken.

## Installment-plan rule

Your internal installment flow should continue to exclude BNPL methods.

Reason:

- `klarna` and `afterpay_clearpay` are already installment-style products
- your internal installment path uses delayed follow-up charging behavior
- mixing both models creates operational and support issues

## Dashboard setup

Enable these methods in Stripe for the exact environment you are using:

- `Klarna`
- `Afterpay / Clearpay`

Stripe keeps test and live dashboard payment-method settings separate.

## Webhook expectations

The webhook should keep handling:

- `payment_intent.processing`
- `payment_intent.succeeded`
- `payment_intent.payment_failed`
- `payment_intent.canceled`

It should also store:

- `payment_provider = 'stripe'`
- `payment_method_type`

Preferred source order for the actual method used:

1. `paymentIntent.payment_method.type` when expanded
2. `latest_charge.payment_method_details.type`
3. retrieved Stripe `PaymentMethod.type`

## Orders table notes

Because Stripe dynamic methods can evolve, do not lock `payment_method_type` to an overly narrow list.

Allowed values after applying `20261201010000_allow_klarna_payment_method.sql` (production application recorded December 1, 2026; see verification note):

- `card`
- `link`
- `affirm` (historical payments)
- `klarna`
- `afterpay_clearpay`

If you later enable more Stripe methods, update the constraint again or remove the constraint entirely.

## Testing checklist

1. Enable `klarna` and `afterpay_clearpay` in Stripe dashboard for the current mode.
2. Apply the latest Supabase migrations.
3. Deploy the updated webhook, payment-intent, and `sync-payment-status` edge functions.
4. Open checkout with an order that is eligible for BNPL.
5. Confirm the checkout UI shows the BNPL guidance block and the Stripe messaging element.
6. Confirm both BNPL methods appear when the order is eligible.
7. Complete a card payment.
8. Complete a Klarna payment.
9. Complete an Afterpay / Clearpay payment.
10. Confirm the order row stores `payment_provider` and `payment_method_type`.

## Verification boundary — December 1, 2026

The owner identified Klarna and Afterpay as the intended providers. Public wording and frontend messaging/order now use these names, conditional on eligibility. Full-payment PaymentIntents still use Stripe dynamic payment methods; frontend preferences do not activate providers or suppress other enabled Stripe methods. Historical Affirm values and the legacy internal-instalment BNPL exclusion are retained.

The previous database constraint omitted Klarna. The additive migration above was applied to production on December 1, 2026. Read-only inspection confirmed the validated constraint includes Klarna and the migration history records version 20261201010000. Website deployment does not apply Supabase migrations. The owner subsequently confirmed on December 1, 2026 that Klarna and Afterpay are both enabled and live in Stripe. Activation is owner-confirmed; no independent live-settings inspection or end-to-end provider payment test was performed.
