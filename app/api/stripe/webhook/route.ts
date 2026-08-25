import { NextResponse } from "next/server"
import { headers } from "next/headers"
import Stripe from "stripe"
import { prisma } from "@/lib/prisma"

const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: "2024-11-20.acacia",
    })
  : null

export async function POST(req: Request) {
  if (!stripe || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json(
      { error: "Stripe not configured" },
      { status: 400 }
    )
  }

  const body = await req.text()
  const signature = headers().get("stripe-signature")

  if (!signature) {
    return NextResponse.json(
      { error: "Missing signature" },
      { status: 400 }
    )
  }

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    )
  } catch (err) {
    console.error("Webhook signature verification failed:", err)
    return NextResponse.json(
      { error: "Invalid signature" },
      { status: 400 }
    )
  }

  // Handle the checkout.session.completed event
  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session

    const userId = session.metadata?.userId
    const credits = parseFloat(session.metadata?.credits || "0")
    const packageId = session.metadata?.packageId

    if (!userId || !credits) {
      console.error("Missing metadata in checkout session")
      return NextResponse.json({ error: "Invalid metadata" }, { status: 400 })
    }

    try {
      // Add credits to user
      await prisma.user.update({
        where: { id: userId },
        data: {
          credits: {
            increment: credits,
          },
        },
      })

      // Create transaction record
      await prisma.transaction.create({
        data: {
          userId,
          type: "deposit",
          amountUsd: (session.amount_total || 0) / 100, // Convert cents to dollars
          credits,
          description: `Purchase: ${packageId} pack`,
          metadata: {
            stripeSessionId: session.id,
            stripePaymentIntent: session.payment_intent,
          },
        },
      })

      console.log(`Added ${credits} credits to user ${userId}`)
    } catch (error) {
      console.error("Error processing payment:", error)
      return NextResponse.json(
        { error: "Failed to process payment" },
        { status: 500 }
      )
    }
  }

  return NextResponse.json({ received: true })
}
