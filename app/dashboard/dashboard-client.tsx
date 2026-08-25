"use client"

import { useState } from "react"
import { signOut } from "next-auth/react"
import { Copy, Check, Plus, Trash2, CreditCard, LogOut, Activity, Key } from "lucide-react"

interface DashboardClientProps {
  user: {
    email: string
    name: string | null
    credits: number
  }
  apiKeys: Array<{
    id: string
    name: string
    key: string
    lastUsedAt: string | null
    createdAt: string
  }>
  stats: {
    totalRequests: number
    totalCreditsUsed: number
    modelUsage: Array<{
      model: string
      count: number
      creditsUsed: number
    }>
  }
  recentTransactions: Array<{
    id: string
    type: string
    credits: number
    description: string | null
    createdAt: string
  }>
  recentRequests: Array<{
    id: string
    model: string
    language: string | null
    creditsUsed: number
    createdAt: string
  }>
}

export default function DashboardClient({
  user,
  apiKeys,
  stats,
  recentTransactions,
  recentRequests,
}: DashboardClientProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [showNewKeyModal, setShowNewKeyModal] = useState(false)
  const [newKeyName, setNewKeyName] = useState("")
  const [isCreating, setIsCreating] = useState(false)

  const copyToClipboard = (text: string, keyId: string) => {
    navigator.clipboard.writeText(text)
    setCopiedKey(keyId)
    setTimeout(() => setCopiedKey(null), 2000)
  }

  const handleCreateKey = async () => {
    if (!newKeyName.trim()) return

    setIsCreating(true)
    try {
      const res = await fetch("/api/keys/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newKeyName }),
      })

      if (res.ok) {
        setNewKeyName("")
        setShowNewKeyModal(false)
        window.location.reload() // Refresh to show new key
      } else {
        alert("Failed to create API key")
      }
    } catch (error) {
      alert("Network error")
    }
    setIsCreating(false)
  }

  const handleRevokeKey = async (keyId: string) => {
    if (!confirm("Are you sure you want to revoke this API key?")) return

    try {
      const res = await fetch("/api/keys/revoke", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keyId }),
      })

      if (res.ok) {
        window.location.reload()
      } else {
        alert("Failed to revoke key")
      }
    } catch (error) {
      alert("Network error")
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
              <p className="text-sm text-gray-600">{user.email}</p>
            </div>
            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-gray-900 transition"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8 max-w-7xl">
        {/* Credits Card */}
        <div className="bg-gradient-to-br from-purple-600 to-purple-800 rounded-lg p-8 text-white mb-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-200 text-sm mb-1">Available Credits</p>
              <p className="text-5xl font-bold">{user.credits.toFixed(2)}</p>
              <p className="text-purple-200 text-sm mt-2">
                Total used: {stats.totalCreditsUsed.toFixed(2)} credits
              </p>
            </div>
            <button
              onClick={() => (window.location.href = "/credits")}
              className="bg-white text-purple-600 px-6 py-3 rounded-lg font-medium hover:bg-purple-50 transition flex items-center gap-2"
            >
              <CreditCard className="h-5 w-5" />
              Buy Credits
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg p-6 border border-gray-200">
            <div className="flex items-center gap-3 mb-2">
              <Activity className="h-5 w-5 text-blue-600" />
              <h3 className="font-semibold text-gray-900">Total Requests</h3>
            </div>
            <p className="text-3xl font-bold text-gray-900">{stats.totalRequests}</p>
          </div>

          <div className="bg-white rounded-lg p-6 border border-gray-200">
            <div className="flex items-center gap-3 mb-2">
              <Key className="h-5 w-5 text-green-600" />
              <h3 className="font-semibold text-gray-900">Active API Keys</h3>
            </div>
            <p className="text-3xl font-bold text-gray-900">{apiKeys.length}</p>
          </div>

          <div className="bg-white rounded-lg p-6 border border-gray-200">
            <h3 className="font-semibold text-gray-900 mb-3">Model Usage (30d)</h3>
            <div className="space-y-2">
              {stats.modelUsage.slice(0, 3).map((usage) => (
                <div key={usage.model} className="flex justify-between text-sm">
                  <span className="text-gray-600">{usage.model}</span>
                  <span className="font-medium text-gray-900">{usage.count}</span>
                </div>
              ))}
              {stats.modelUsage.length === 0 && (
                <p className="text-sm text-gray-500">No usage yet</p>
              )}
            </div>
          </div>
        </div>

        {/* API Keys Section */}
        <div className="bg-white rounded-lg border border-gray-200 mb-8">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">API Keys</h2>
                <p className="text-sm text-gray-600 mt-1">
                  Use these keys in your VS Code extension
                </p>
              </div>
              <button
                onClick={() => setShowNewKeyModal(true)}
                className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition"
              >
                <Plus className="h-4 w-4" />
                New Key
              </button>
            </div>
          </div>

          <div className="divide-y divide-gray-200">
            {apiKeys.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                No API keys yet. Create one to get started!
              </div>
            ) : (
              apiKeys.map((apiKey) => (
                <div key={apiKey.id} className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-gray-900">{apiKey.name}</h3>
                        <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded">
                          Active
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <code className="text-sm bg-gray-100 px-3 py-1 rounded font-mono">
                          {apiKey.key.substring(0, 20)}...{apiKey.key.slice(-4)}
                        </code>
                        <button
                          onClick={() => copyToClipboard(apiKey.key, apiKey.id)}
                          className="p-2 hover:bg-gray-100 rounded transition"
                        >
                          {copiedKey === apiKey.id ? (
                            <Check className="h-4 w-4 text-green-600" />
                          ) : (
                            <Copy className="h-4 w-4 text-gray-600" />
                          )}
                        </button>
                      </div>
                      <p className="text-xs text-gray-500 mt-2">
                        Created: {new Date(apiKey.createdAt).toLocaleDateString()} •{" "}
                        Last used:{" "}
                        {apiKey.lastUsedAt
                          ? new Date(apiKey.lastUsedAt).toLocaleDateString()
                          : "Never"}
                      </p>
                    </div>
                    <button
                      onClick={() => handleRevokeKey(apiKey.id)}
                      className="ml-4 p-2 text-red-600 hover:bg-red-50 rounded transition"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Recent Transactions */}
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">Recent Transactions</h2>
            </div>
            <div className="divide-y divide-gray-200">
              {recentTransactions.length === 0 ? (
                <div className="p-6 text-center text-gray-500 text-sm">
                  No transactions yet
                </div>
              ) : (
                recentTransactions.map((tx) => (
                  <div key={tx.id} className="p-4 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {tx.description || tx.type}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(tx.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <span
                      className={`text-sm font-semibold ${
                        tx.credits > 0 ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      {tx.credits > 0 ? "+" : ""}
                      {tx.credits.toFixed(2)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recent Requests */}
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">Recent Requests</h2>
            </div>
            <div className="divide-y divide-gray-200">
              {recentRequests.length === 0 ? (
                <div className="p-6 text-center text-gray-500 text-sm">
                  No requests yet
                </div>
              ) : (
                recentRequests.map((req) => (
                  <div key={req.id} className="p-4 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{req.model}</p>
                      <p className="text-xs text-gray-500">
                        {req.language || "Unknown"} •{" "}
                        {new Date(req.createdAt).toLocaleTimeString()}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-gray-600">
                      {req.creditsUsed.toFixed(3)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* New Key Modal */}
      {showNewKeyModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Create New API Key</h3>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Key Name
              </label>
              <input
                type="text"
                value={newKeyName}
                onChange={(e) => setNewKeyName(e.target.value)}
                placeholder="VS Code - MacBook Pro"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
              />
              <p className="text-xs text-gray-500 mt-1">
                Choose a name to identify where you'll use this key
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowNewKeyModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateKey}
                disabled={!newKeyName.trim() || isCreating}
                className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isCreating ? "Creating..." : "Create Key"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
