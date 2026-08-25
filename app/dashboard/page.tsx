import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import DashboardClient from "./dashboard-client"

export default async function DashboardPage() {
  const session = await auth()

  if (!session?.user) {
    redirect("/login")
  }

  // Fetch user data with credits and API keys
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      apiKeys: {
        where: { revokedAt: null },
        orderBy: { createdAt: "desc" },
      },
      transactions: {
        orderBy: { createdAt: "desc" },
        take: 10,
      },
      aiRequests: {
        orderBy: { createdAt: "desc" },
        take: 5,
      },
    },
  })

  if (!user) {
    redirect("/login")
  }

  // Calculate usage stats
  const totalRequests = await prisma.aiRequest.count({
    where: { userId: user.id },
  })

  const totalCreditsUsed = await prisma.aiRequest.aggregate({
    where: { userId: user.id },
    _sum: { creditsUsed: true },
  })

  const recentUsage = await prisma.aiRequest.groupBy({
    by: ["model"],
    where: {
      userId: user.id,
      createdAt: {
        gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Last 30 days
      },
    },
    _count: { id: true },
    _sum: { creditsUsed: true },
  })

  return (
    <DashboardClient
      user={{
        email: user.email,
        name: user.name,
        credits: user.credits,
      }}
      apiKeys={user.apiKeys.map((key) => ({
        id: key.id,
        name: key.name,
        key: key.key,
        lastUsedAt: key.lastUsedAt?.toISOString() || null,
        createdAt: key.createdAt.toISOString(),
      }))}
      stats={{
        totalRequests,
        totalCreditsUsed: totalCreditsUsed._sum.creditsUsed || 0,
        modelUsage: recentUsage.map((usage) => ({
          model: usage.model,
          count: usage._count.id,
          creditsUsed: usage._sum.creditsUsed || 0,
        })),
      }}
      recentTransactions={user.transactions.map((tx) => ({
        id: tx.id,
        type: tx.type,
        credits: tx.credits,
        description: tx.description,
        createdAt: tx.createdAt.toISOString(),
      }))}
      recentRequests={user.aiRequests.map((req) => ({
        id: req.id,
        model: req.model,
        language: req.language,
        creditsUsed: req.creditsUsed,
        createdAt: req.createdAt.toISOString(),
      }))}
    />
  )
}
