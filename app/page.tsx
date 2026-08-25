import { Sparkles, Terminal, Code, Zap } from 'lucide-react';
import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navigation - Clean like cline.bot */}
      <nav className="border-b border-gray-200">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-8">
              <Link href="/" className="flex items-center gap-2">
                <Sparkles className="h-6 w-6 text-purple-600" />
                <span className="text-xl font-bold text-gray-900">OneClick</span>
              </Link>
              <div className="hidden md:flex items-center gap-6 text-sm">
                <Link href="#" className="text-gray-600 hover:text-gray-900">API</Link>
                <Link href="#" className="text-gray-600 hover:text-gray-900">CLI</Link>
                <Link href="#" className="text-gray-600 hover:text-gray-900">SDK</Link>
                <Link href="#" className="text-gray-600 hover:text-gray-900">Docs</Link>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Link 
                href="/login" 
                className="text-gray-700 hover:text-gray-900 text-sm font-medium"
              >
                Sign In
              </Link>
              <Link 
                href="/signup"
                className="bg-black hover:bg-gray-800 text-white px-4 py-2 rounded-md text-sm font-medium transition"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section - Like cline.bot */}
      <main className="container mx-auto px-6 py-20">
        <div className="grid lg:grid-cols-2 gap-16 items-center max-w-6xl mx-auto">
          {/* Left Side - Text */}
          <div>
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
              The{' '}
              <span className="text-purple-600">AI Agent</span>
              <br />
              Platform
            </h1>
            
            <p className="text-xl text-gray-600 mb-4">
              Ship securely with{' '}
              <span className="font-semibold text-gray-900">Claude</span>,{' '}
              <span className="font-semibold text-gray-900">GPT-4</span>,{' '}
              <span className="font-semibold text-gray-900">Gemini</span>
            </p>

            <p className="text-gray-600 mb-8 leading-relaxed">
              One powerful API. Use it in your app, your terminal, or embed it in your own products.
              <br />
              Pay as you go. No subscriptions.
            </p>

            {/* Usage badges */}
            <div className="flex flex-wrap gap-4 mb-8">
              <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-4 py-2">
                <Terminal className="h-4 w-4 text-purple-600" />
                <span className="text-sm font-medium text-gray-700">CLI</span>
              </div>
              <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-4 py-2">
                <Code className="h-4 w-4 text-purple-600" />
                <span className="text-sm font-medium text-gray-700">API</span>
              </div>
              <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-4 py-2">
                <Zap className="h-4 w-4 text-purple-600" />
                <span className="text-sm font-medium text-gray-700">SDK</span>
              </div>
            </div>

            {/* Installation */}
            <div className="bg-gray-900 rounded-lg p-4 mb-8">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-400 text-xs font-mono">TERMINAL</span>
                <button className="text-gray-400 hover:text-white text-xs">Copy</button>
              </div>
              <code className="text-green-400 font-mono text-sm">
                $ npm install oneclick
              </code>
            </div>

            <p className="text-sm text-gray-500">
              Works on macOS, Windows, Linux.
            </p>
          </div>

          {/* Right Side - ASCII Art Animation (like cline.bot) */}
          <div className="hidden lg:block">
            <div className="bg-gray-50 rounded-2xl p-8 border border-gray-200">
              <pre className="text-xs font-mono text-gray-600 leading-relaxed overflow-hidden">
{`                  ╭─────────────╮
                    │   OneClick  │
                    │   AI Agent  │
                    ╰──────┬──────╯
                           │
         ╭─────────────────┼─────────────────╮
         │                 │                 │
    ╭────▼────╮       ╭────▼────╮       ╭────▼────╮
    │  GPT-4  │       │ Claude  │       │ Gemini  │
    ╰────┬────╯       ╰────┬────╯       ╰────┬────╯
         │                 │                 │
         ╰─────────────────┼─────────────────╯
                           │
                      ╭────▼────╮
                      │ Response│
                      ╰─────────╯

    ⚡ Fast     🔒 Secure     💰 Pay-as-you-go
`}
              </pre>
            </div>
          </div>
        </div>

        {/* Stats - Like cline.bot */}
        <div className="max-w-6xl mx-auto mt-20 pt-12 border-t border-gray-200">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-gray-900 mb-2">1M+</div>
              <div className="text-gray-600">API Requests</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-gray-900 mb-2">99.9%</div>
              <div className="text-gray-600">Uptime</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-gray-900 mb-2">&lt;100ms</div>
              <div className="text-gray-600">Response Time</div>
            </div>
          </div>
        </div>
      </main>

      {/* Features Section */}
      <section className="bg-gray-50 py-20 border-y border-gray-200">
        <div className="container mx-auto px-6">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">
              Everything you need to ship AI
            </h2>
            
            <div className="grid md:grid-cols-3 gap-8">
              <div className="bg-white rounded-xl p-6 border border-gray-200">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                  <Terminal className="h-5 w-5 text-purple-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Simple API
                </h3>
                <p className="text-gray-600 text-sm">
                  One endpoint for all models. Switch between GPT-4, Claude, Gemini instantly.
                </p>
              </div>

              <div className="bg-white rounded-xl p-6 border border-gray-200">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                  <Zap className="h-5 w-5 text-purple-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Lightning Fast
                </h3>
                <p className="text-gray-600 text-sm">
                  Sub-100ms response times. Built on edge infrastructure.
                </p>
              </div>

              <div className="bg-white rounded-xl p-6 border border-gray-200">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                  <Sparkles className="h-5 w-5 text-purple-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Pay As You Go
                </h3>
                <p className="text-gray-600 text-sm">
                  No subscriptions. Buy credits, use AI. Simple and transparent.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-6 py-20">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Ready to build?
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Start shipping AI-powered features today
          </p>
          <Link 
            href="/signup"
            className="inline-block bg-black hover:bg-gray-800 text-white px-8 py-3 rounded-lg text-lg font-semibold transition"
          >
            Get Started Free
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 py-12">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-purple-600" />
              <span className="font-semibold text-gray-900">OneClick</span>
            </div>
            <div className="flex gap-8 text-sm text-gray-600">
              <Link href="/about" className="hover:text-gray-900">About</Link>
              <Link href="/pricing" className="hover:text-gray-900">Pricing</Link>
              <Link href="/docs" className="hover:text-gray-900">Docs</Link>
              <Link href="/contact" className="hover:text-gray-900">Contact</Link>
            </div>
            <div className="text-sm text-gray-500">
              © 2026 OneClick
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
