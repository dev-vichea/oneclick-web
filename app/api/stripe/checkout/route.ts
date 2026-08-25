import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import Stripe from "stripe"

// Initialize Stripe (will need real keys in production)
const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: "2024-11-20.acacia",
    })
  : null

// Credit packages
const CREDIT_PACKAGES = {
  starter: {
    credits: 100,
    price: 10, // $10 USD
    name: "Starter Pack",
  },
  pro: {
    credits: 500,
    price: 40, // $40 USD (20% discount)
    name: "Pro Pack",
  },
  enterprise: {
    credits: 2000,
    price: 120, // $120 USD (40% discount)
    name: "Enterprise Pack",
  },
}

export async function POST(req: Request) {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { packageId } = await req.json()

    if (!packageId || !(packageId in CREDIT_PACKAGES)) {
      return NextResponse.json({ error: "Invalid package" }, { status: 400 })
    }

    // Check if Stripe is configured
    if (!stripe || !process.env.STRIPE_SECRET_KEY) {
      // For development: simulate payment (FREE credits for testing)
      return NextResponse.json({
        devMode: true,
        message: "Stripe not configured. Use the demo purchase button instead.",
      })
    }

    const packageInfo =
      CREDIT_PACKAGES[packageId as keyof typeof CREDIT_PACKAGES]

    // Create Stripe checkout session
    const checkoutSession = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: packageInfo.name,
              description: `${packageInfo.credits} OneClick AI credits`,
            },
            unit_amount: packageInfo.price * 100, // Convert to cents
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${process.env.NEXTAUTH_URL}/dashboard?payment=success`,
      cancel_url: `${process.env.NEXTAUTH_URL}/dashboard?payment=cancelled`,
      metadata: {
        userId: session.user.id,
        credits: packageInfo.credits.toString(),
        packageId,
      },
    })

    return NextResponse.json({
      sessionId: checkoutSession.id,
      url: checkoutSession.url,
    })
  } catch (error) {
    console.error("Stripe checkout error:", error)
    return NextResponse.json(
      { error: "Failed to create checkout session" },
      { status: 500 }
    )
  }
}
