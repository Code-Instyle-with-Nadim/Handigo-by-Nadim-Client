import { NextResponse } from "next/server"

/**
 * Legacy placeholder route from the original Stripe quickstart. Booking
 * checkout sessions are now created through the Express backend
 * (`POST /payments/checkout`) via the customer booking actions.
 */
export async function POST() {
  return NextResponse.json(
    { error: "Use the booking checkout flow to start a payment." },
    { status: 410 }
  )
}
