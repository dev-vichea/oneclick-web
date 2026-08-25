import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

const BIFROST_URL = process.env.BIFROST_URL || "http://localhost:8080/v1"

// CORS headers for VS Code extension
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
}

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders })
}

// Credit costs per model (approximate, adjust based on your pricing)
const MODEL_COSTS: Record<string, number> = {
  "gpt-4o": 0.5,
  "gpt-4o-mini": 0.1,
  "claude-3-5-sonnet-20241022": 0.4,
  "claude-3-5-haiku-20241022": 0.08,
  "gemini-2.0-flash-exp": 0.05,
  // Default cost for unknown models
  default: 0.2,
}

function estimateCost(model: string, promptTokens: number = 1000): number {
  const baseCost = MODEL_COSTS[model] || MODEL_COSTS.default
  // Simple estimation: base cost per 1000 tokens
  return (baseCost * promptTokens) / 1000
}

export async function POST(req: Request) {
  const startTime = Date.now()

  try {
    // Extract API key from Authorization header
    const authHeader = req.headers.get("authorization")
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Missing or invalid Authorization header" },
        { status: 401 }
      )
    }

    const apiKey = authHeader.replace("Bearer ", "")

    // Validate API key and get user
    const keyRecord = await prisma.apiKey.findUnique({
      where: { key: apiKey },
      include: { user: true },
    })

    if (!keyRecord) {
      return NextResponse.json(
        { error: "Invalid API key" },
        { status: 401 }
      )
    }

    if (keyRecord.revokedAt) {
      return NextResponse.json(
        { error: "API key has been revoked" },
        { status: 401 }
      )
    }

    const user = keyRecord.user

    // Parse request body
    const body = await req.json()
    const { model, messages, stream = false, language } = body

    if (!model || !messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: "Invalid request: model and messages are required" },
        { status: 400 }
      )
    }

    // Estimate prompt tokens (rough approximation: 4 chars = 1 token)
    const promptText = messages.map((m: any) => m.content).join(" ")
    const estimatedTokens = Math.ceil(promptText.length / 4)

    // Estimate cost before making the request
    const estimatedCost = estimateCost(model, estimatedTokens)

    // Check if user has enough credits
    if (user.credits < estimatedCost) {
      return NextResponse.json(
        {
          error: "Insufficient credits",
          required: estimatedCost,
          available: user.credits,
        },
        { status: 402 }
      )
    }

    // Forward request to Bifrost
    const bifrostResponse = await fetch(`${BIFROST_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages,
        stream,
      }),
    })

    if (!bifrostResponse.ok) {
      const errorText = await bifrostResponse.text()
      console.error("Bifrost error:", errorText)
      return NextResponse.json(
        { error: "AI service error", details: errorText },
        { status: bifrostResponse.status }
      )
    }

    // Handle streaming response
    if (stream) {
      // For streaming, we'll proxy the stream and track usage after
      // Note: This is simplified - production would need more sophisticated tracking
      return new Response(bifrostResponse.body, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
        },
      })
    }

    // Handle non-streaming response
    const responseData = await bifrostResponse.json()
    const responseTimeMs = Date.now() - startTime

    // Calculate actual cost based on token usage from response
    const usageTokens =
      responseData.usage?.total_tokens || estimatedTokens * 1.5 // Estimate if not provided
    const actualCost = estimateCost(model, usageTokens)

    // Deduct credits from user
    await prisma.user.update({
      where: { id: user.id },
      data: {
        credits: {
          decrement: actualCost,
        },
      },
    })

    // Create usage transaction
    await prisma.transaction.create({
      data: {
        userId: user.id,
        type: "usage",
        credits: -actualCost,
        description: `AI request - ${model}`,
        metadata: {
          model,
          tokens: usageTokens,
        },
      },
    })

    // Log the AI request
    await prisma.aiRequest.create({
      data: {
        userId: user.id,
        apiKeyId: keyRecord.id,
        model,
        prompt: promptText.substring(0, 5000), // Limit stored prompt length
        response: JSON.stringify(responseData.choices?.[0]?.message).substring(
          0,
          5000
        ),
        creditsUsed: actualCost,
        tokensUsed: usageTokens,
        responseTimeMs,
        language: language || null,
      },
    })

    // Update API key last used timestamp
    await prisma.apiKey.update({
      where: { id: keyRecord.id },
      data: { lastUsedAt: new Date() },
    })

    // Return response to client with remaining credits
    return NextResponse.json(
      {
        ...responseData,
        usage: {
          ...responseData.usage,
          creditsUsed: actualCost,
          creditsRemaining: user.credits - actualCost,
        },
      },
      { headers: corsHeaders }
    )
  } catch (error) {
    console.error("Extension chat API error:", error)
    return NextResponse.json(
      {
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    )
  }
}

// GET endpoint to check API key validity and credits
export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get("authorization")
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Missing or invalid Authorization header" },
        { status: 401 }
      )
    }

    const apiKey = authHeader.replace("Bearer ", "")

    const keyRecord = await prisma.apiKey.findUnique({
      where: { key: apiKey },
      include: { user: true },
    })

    if (!keyRecord || keyRecord.revokedAt) {
      return NextResponse.json(
        { error: "Invalid or revoked API key" },
        { status: 401 }
      )
    }

    return NextResponse.json({
      valid: true,
      credits: keyRecord.user.credits,
      email: keyRecord.user.email,
      keyName: keyRecord.name,
    }, { headers: corsHeaders })
  } catch (error) {
    console.error("API key validation error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
