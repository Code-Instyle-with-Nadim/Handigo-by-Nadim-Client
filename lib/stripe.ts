import Stripe from "stripe"

let stripeClient: Stripe | null = null

/**
 * Lazily create the Stripe client so the app can still boot without payment
 * credentials configured. The error is only raised when checkout is used.
 */
export function getStripe() {
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim()

  if (!secretKey) {
    throw new Error(
      "Stripe is not configured. Add STRIPE_SECRET_KEY to your environment."
    )
  }

  stripeClient ??= new Stripe(secretKey)

  return stripeClient
}

export async function retrieveCheckoutSession(sessionId: string) {
  return getStripe().checkout.sessions.retrieve(sessionId)
}

export function getStripeTransactionId(session: Stripe.Checkout.Session) {
  if (typeof session.payment_intent === "string") {
    return session.payment_intent
  }

  return session.payment_intent?.id || session.id
}
