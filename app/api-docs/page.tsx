export default function ApiDocsPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-6 py-12 max-w-4xl">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">API Documentation</h1>
        <p className="text-gray-600 mb-8">
          Use OneClick API in your VS Code extension to access AI models
        </p>

        {/* Quick Start */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Quick Start</h2>
          <ol className="list-decimal list-inside space-y-3 text-gray-700">
            <li>Sign up and get 10 free credits</li>
            <li>Create an API key from your dashboard</li>
            <li>Use the API key in your VS Code extension</li>
          </ol>
        </section>

        {/* Authentication */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Authentication</h2>
          <p className="text-gray-700 mb-4">
            Include your API key in the Authorization header:
          </p>
          <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
            <code>{`Authorization: Bearer onc_your_api_key_here`}</code>
          </pre>
        </section>

        {/* Chat Endpoint */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            POST /api/extension/chat
          </h2>
          <p className="text-gray-700 mb-4">Send chat completion requests</p>

          <h3 className="text-lg font-semibold text-gray-900 mb-2">Request:</h3>
          <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto mb-4">
            <code>{`{
  "model": "gpt-4o-mini",
  "messages": [
    { "role": "system", "content": "You are a helpful assistant" },
    { "role": "user", "content": "Hello!" }
  ],
  "stream": false,
  "language": "typescript"
}`}</code>
          </pre>

          <h3 className="text-lg font-semibold text-gray-900 mb-2">Response:</h3>
          <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
            <code>{`{
  "id": "chatcmpl-...",
  "choices": [...],
  "usage": {
    "prompt_tokens": 20,
    "completion_tokens": 50,
    "total_tokens": 70,
    "creditsUsed": 0.007,
    "creditsRemaining": 9.993
  }
}`}</code>
          </pre>
        </section>

        {/* Check Balance */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            GET /api/extension/chat
          </h2>
          <p className="text-gray-700 mb-4">Check API key validity and credits</p>

          <h3 className="text-lg font-semibold text-gray-900 mb-2">Response:</h3>
          <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
            <code>{`{
  "valid": true,
  "credits": 9.993,
  "email": "you@example.com",
  "keyName": "VS Code - MacBook Pro"
}`}</code>
          </pre>
        </section>

        {/* Supported Models */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Supported Models</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full border border-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">
                    Model
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">
                    Cost (per 1K tokens)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                <tr>
                  <td className="px-4 py-3 text-sm text-gray-900">gpt-4o</td>
                  <td className="px-4 py-3 text-sm text-gray-700">0.5 credits</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 text-sm text-gray-900">gpt-4o-mini</td>
                  <td className="px-4 py-3 text-sm text-gray-700">0.1 credits</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 text-sm text-gray-900">
                    claude-3-5-sonnet-20241022
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">0.4 credits</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 text-sm text-gray-900">
                    claude-3-5-haiku-20241022
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">0.08 credits</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 text-sm text-gray-900">
                    gemini-2.0-flash-exp
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">0.05 credits</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Error Codes */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Error Codes</h2>
          <ul className="space-y-3">
            <li>
              <code className="bg-gray-100 px-2 py-1 rounded text-sm">401</code>
              <span className="ml-2 text-gray-700">Invalid or revoked API key</span>
            </li>
            <li>
              <code className="bg-gray-100 px-2 py-1 rounded text-sm">402</code>
              <span className="ml-2 text-gray-700">Insufficient credits</span>
            </li>
            <li>
              <code className="bg-gray-100 px-2 py-1 rounded text-sm">400</code>
              <span className="ml-2 text-gray-700">Invalid request format</span>
            </li>
            <li>
              <code className="bg-gray-100 px-2 py-1 rounded text-sm">500</code>
              <span className="ml-2 text-gray-700">Server error</span>
            </li>
          </ul>
        </section>

        {/* Base URL */}
        <section className="mb-12 bg-purple-50 border border-purple-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-purple-900 mb-2">Base URL</h3>
          <code className="text-purple-700">http://localhost:3000/api/extension</code>
          <p className="text-sm text-purple-800 mt-2">
            Replace with your production domain when deployed
          </p>
        </section>
      </div>
    </div>
  )
}
