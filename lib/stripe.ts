import "server-only"
import Stripe from "stripe"

let stripeClient: Stripe | null = null

/**
 * Lazily create (and reuse) the Stripe client. The secret key is read at call
 * time, which keeps builds working without Stripe credentials and gives the
 * checkout action a recognizable error to translate into a user-facing message.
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

/**
 * Ask Stripe for the authoritative state of a Checkout Session. The payment
 * verification route uses this rather than trusting query-string values, so a
 * customer cannot mark a booking paid by editing the URL.
 */
export async function retrieveCheckoutSession(sessionId: string) {
  return getStripe().checkout.sessions.retrieve(sessionId)
}

/**
 * Pick the best transaction reference from a paid Checkout Session: the Payment
 * Intent id when Stripe expanded it, otherwise the session id. Stored on the
 * payment row so admins can trace a receipt back to Stripe.
 */
export function getStripeTransactionId(session: Stripe.Checkout.Session) {
  if (typeof session.payment_intent === "string") {
    return session.payment_intent
  }

  return session.payment_intent?.id || session.id
}
