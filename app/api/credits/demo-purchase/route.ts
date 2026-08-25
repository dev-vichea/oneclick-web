import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// Demo purchase endpoint for development (no real payment)
// Remove this in production!

const DEMO_PACKAGES = {
  starter: { credits: 100, price: 10 },
  pro: { credits: 500, price: 40 },
  enterprise: { credits: 2000, price: 120 },
}

export async function POST(req: Request) {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { packageId } = await req.json()

    if (!packageId || !(packageId in DEMO_PACKAGES)) {
      return NextResponse.json({ error: "Invalid package" }, { status: 400 })
    }

    const packageInfo = DEMO_PACKAGES[packageId as keyof typeof DEMO_PACKAGES]

    // Add credits to user (FREE for demo)
    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        credits: {
          increment: packageInfo.credits,
        },
      },
    })

    // Create transaction record
    await prisma.transaction.create({
      data: {
        userId: session.user.id,
        type: "deposit",
        amountUsd: 0, // Free for demo
        credits: packageInfo.credits,
        description: `Demo purchase: ${packageId} pack (FREE)`,
      },
    })

    return NextResponse.json({
      success: true,
      credits: packageInfo.credits,
      message: "Demo credits added! (No real payment in development)",
    })
  } catch (error) {
    console.error("Demo purchase error:", error)
    return NextResponse.json(
      { error: "Failed to add credits" },
      { status: 500 }
    )
  }
}
