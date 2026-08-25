import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function POST(req: Request) {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const { keyId } = await req.json()

    if (!keyId || typeof keyId !== "string") {
      return NextResponse.json(
        { error: "Key ID is required" },
        { status: 400 }
      )
    }

    // Find the key and verify ownership
    const apiKey = await prisma.apiKey.findUnique({
      where: { id: keyId },
    })

    if (!apiKey) {
      return NextResponse.json(
        { error: "API key not found" },
        { status: 404 }
      )
    }

    if (apiKey.userId !== session.user.id) {
      return NextResponse.json(
        { error: "Unauthorized to revoke this key" },
        { status: 403 }
      )
    }

    if (apiKey.revokedAt) {
      return NextResponse.json(
        { error: "Key already revoked" },
        { status: 400 }
      )
    }

    // Revoke the key
    await prisma.apiKey.update({
      where: { id: keyId },
      data: { revokedAt: new Date() },
    })

    return NextResponse.json(
      { message: "API key revoked successfully" },
      { status: 200 }
    )
  } catch (error) {
    console.error("API key revocation error:", error)
    return NextResponse.json(
      { error: "Failed to revoke API key" },
      { status: 500 }
    )
  }
}
