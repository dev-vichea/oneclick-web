import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { randomBytes } from "crypto"

// Generate a secure API key with prefix
function generateApiKey(): string {
  const randomPart = randomBytes(32).toString("hex")
  return `onc_${randomPart}`
}

export async function POST(req: Request) {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const { name } = await req.json()

    if (!name || typeof name !== "string" || name.trim().length === 0) {
      return NextResponse.json(
        { error: "API key name is required" },
        { status: 400 }
      )
    }

    // Check if user has too many active keys (max 10)
    const activeKeysCount = await prisma.apiKey.count({
      where: {
        userId: session.user.id,
        revokedAt: null,
      },
    })

    if (activeKeysCount >= 10) {
      return NextResponse.json(
        { error: "Maximum of 10 active API keys allowed" },
        { status: 400 }
      )
    }

    // Generate unique API key
    let apiKey = generateApiKey()
    let attempts = 0
    const maxAttempts = 5

    // Ensure uniqueness (very unlikely to collide, but be safe)
    while (attempts < maxAttempts) {
      const existing = await prisma.apiKey.findUnique({
        where: { key: apiKey },
      })

      if (!existing) break

      apiKey = generateApiKey()
      attempts++
    }

    if (attempts === maxAttempts) {
      return NextResponse.json(
        { error: "Failed to generate unique key. Please try again." },
        { status: 500 }
      )
    }

    // Create the API key
    const newKey = await prisma.apiKey.create({
      data: {
        userId: session.user.id,
        key: apiKey,
        name: name.trim(),
      },
    })

    return NextResponse.json(
      {
        id: newKey.id,
        name: newKey.name,
        key: newKey.key,
        createdAt: newKey.createdAt,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("API key generation error:", error)
    return NextResponse.json(
      { error: "Failed to generate API key" },
      { status: 500 }
    )
  }
}
