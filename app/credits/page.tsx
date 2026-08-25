"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Check, Zap } from "lucide-react"

const PACKAGES = [
  {
    id: "starter",
    name: "Starter",
    credits: 100,
    price: 10,
    pricePerCredit: 0.1,
    features: ["100 AI credits", "All models", "API access", "Email support"],
  },
  {
    id: "pro",
    name: "Pro",
    credits: 500,
    price: 40,
    pricePerCredit: 0.08,
    popular: true,
    features: [
      "500 AI credits",
      "20% bonus",
      "All models",
      "API access",
      "Priority support",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    credits: 2000,
    price: 120,
    pricePerCredit: 0.06,
    features: [
      "2000 AI credits",
      "40% bonus",
      "All models",
      "API access",
      "Priority support",
      "Custom integration",
    ],
  },
]

export default function CreditsPage() {
  const router = useRouter()
  const [loading, setLoading] = useState<string | null>(null)

  const handlePurchase = async (packageId: string) => {
    setLoading(packageId)

    try {
      // Try Stripe checkout first
      const stripeRes = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packageId }),
      })

      const stripeData = await stripeRes.json()

      if (stripeData.devMode) {
        // Fallback to demo purchase in development
        const demoRes = await fetch("/api/credits/demo-purchase", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ packageId }),
        })

        if (demoRes.ok) {
          alert("✅ Demo credits added! (Development mode - no real payment)")
          router.push("/dashboard")
          router.refresh()
        } else {
          alert("Failed to add credits")
        }
      } else if (stripeData.url) {
        // Redirect to Stripe checkout
        window.location.href = stripeData.url
      } else {
        alert("Failed to create checkout session")
      }
    } catch (error) {
      console.error("Purchase error:", error)
      alert("Network error")
    }

    setLoading(null)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-white">
      <div className="container mx-auto px-6 py-16 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-purple-100 text-purple-700 px-4 py-2 rounded-full text-sm font-medium mb-4">
            <Zap className="h-4 w-4" />
            Pay as you go
          </div>
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Buy AI Credits
          </h1>
          <p className="text-xl text-gray-600">
            No subscriptions. No commitments. Pay only for what you use.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-8">
          {PACKAGES.map((pkg) => (
            <div
              key={pkg.id}
              className={`relative bg-white rounded-2xl p-8 border-2 ${
                pkg.popular
                  ? "border-purple-600 shadow-xl"
                  : "border-gray-200 shadow-lg"
              }`}
            >
              {pkg.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="bg-purple-600 text-white px-4 py-1 rounded-full text-sm font-medium">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  {pkg.name}
                </h3>
                <div className="mb-1">
                  <span className="text-5xl font-bold text-gray-900">
                    ${pkg.price}
                  </span>
                </div>
                <p className="text-gray-600">{pkg.credits} credits</p>
                <p className="text-sm text-gray-500">
                  ${pkg.pricePerCredit.toFixed(3)} per credit
                </p>
              </div>

              <ul className="space-y-3 mb-8">
                {pkg.features.map((feature, i) => (
                  <li key={i} className="flex items-center gap-2 text-gray-700">
                    <Check className="h-5 w-5 text-green-600 flex-shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handlePurchase(pkg.id)}
                disabled={loading === pkg.id}
                className={`w-full py-3 px-6 rounded-lg font-medium transition ${
                  pkg.popular
                    ? "bg-purple-600 text-white hover:bg-purple-700"
                    : "bg-gray-900 text-white hover:bg-gray-800"
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {loading === pkg.id ? "Processing..." : "Purchase Now"}
              </button>
            </div>
          ))}
        </div>

        {/* FAQ */}
        <div className="mt-20 max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-8">
            Frequently Asked Questions
          </h2>
          <div className="space-y-6">
            <div className="bg-white rounded-lg p-6 shadow">
              <h3 className="font-semibold text-gray-900 mb-2">
                How do credits work?
              </h3>
              <p className="text-gray-600">
                Each AI request consumes credits based on the model and tokens
                used. For example, GPT-4o costs ~0.5 credits per 1000 tokens,
                while GPT-4o-mini costs ~0.1 credits per 1000 tokens.
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow">
              <h3 className="font-semibold text-gray-900 mb-2">
                Do credits expire?
              </h3>
              <p className="text-gray-600">
                No! Your credits never expire. Use them whenever you need them.
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow">
              <h3 className="font-semibold text-gray-900 mb-2">
                Can I get a refund?
              </h3>
              <p className="text-gray-600">
                Yes, we offer refunds within 7 days of purchase if you haven't
                used the credits yet. Contact support for assistance.
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow">
              <h3 className="font-semibold text-gray-900 mb-2">
                What payment methods do you accept?
              </h3>
              <p className="text-gray-600">
                We accept all major credit cards through Stripe. Payment is
                secure and encrypted.
              </p>
            </div>
          </div>
        </div>

        {/* Back to Dashboard */}
        <div className="text-center mt-12">
          <a
            href="/dashboard"
            className="text-purple-600 hover:text-purple-700 font-medium"
          >
            ← Back to Dashboard
          </a>
        </div>
      </div>
    </div>
  )
}
