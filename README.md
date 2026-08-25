# OneClick - AI Agent Platform

> Your AI Agent, One Click Away

A modern landing page and user dashboard for managing AI credits and API keys, designed for VS Code extension integration. Similar to cline.bot - users sign up, purchase credits, get API keys, and use them in their IDE.

## 🌟 Features

- **Clean Landing Page** - Inspired by cline.bot design
- **User Authentication** - Email/password signup and login
- **Credit System** - Pay-as-you-go, no subscriptions
- **API Key Management** - Generate and manage keys for VS Code
- **Dashboard** - View balance, usage stats, and activity
- **Stripe Integration** - Secure payment processing
- **AI Gateway API** - Validates keys, checks credits, proxies to Bifrost

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Set up database (already done)
# Supabase connected, schema pushed

# Run development server
npm run dev
```

Visit http://localhost:3000

## 📦 Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Database**: PostgreSQL (Supabase)
- **ORM**: Prisma
- **Auth**: NextAuth.js
- **Payments**: Stripe
- **UI**: Tailwind CSS + Lucide Icons
- **Language**: TypeScript

## 🏗️ Architecture

```
User → OneClick Website → VS Code Extension → OneClick API → Bifrost → AI Models
```

1. User signs up and buys credits on website
2. User creates API key in dashboard
3. User pastes API key into VS Code extension settings
4. Extension sends AI requests to OneClick API
5. API validates key, checks credits, proxies to Bifrost
6. Bifrost routes to OpenAI/Claude/Gemini
7. Response returns with credits used/remaining

## 🎯 Business Model

**GitHub Copilot approach**: Web handles auth & payment, AI runs in IDE.

- Users purchase credits (not subscriptions)
- Credits never expire
- Pay only for what you use
- Different models have different costs

### Pricing:
- **Starter**: $10 → 100 credits
- **Pro**: $40 → 500 credits (20% bonus)
- **Enterprise**: $120 → 2000 credits (40% bonus)

## 🔑 API Endpoints

### For VS Code Extension:

**POST /api/extension/chat**
```json
{
  "model": "gpt-4o-mini",
  "messages": [{"role": "user", "content": "Hello!"}],
  "stream": false,
  "language": "typescript"
}
```

**GET /api/extension/chat**
- Check API key validity and balance

## 📱 Pages

- `/` - Landing page (cline.bot inspired)
- `/signup` - User registration
- `/login` - User login
- `/dashboard` - Main user dashboard
- `/credits` - Purchase credits
- `/api-docs` - API documentation

## 🔐 Environment Variables

Required in `.env`:
```env
DATABASE_URL=postgresql://...
DIRECT_URL=postgresql://...
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret
BIFROST_URL=http://localhost:8080/v1
STRIPE_SECRET_KEY=sk_test_... (optional for dev)
```

## 📊 Database Schema

- **User** - Email, password, credits balance
- **ApiKey** - API keys for VS Code extension
- **Transaction** - Credit purchases and usage
- **AiRequest** - Log of all AI requests

## 🧪 Development Mode

Without Stripe keys, the app runs in demo mode:
- All credit purchases are FREE
- Perfect for testing the flow
- No real payment processing

## 🚢 Deployment

Ready to deploy to:
- Vercel (recommended for Next.js)
- Railway
- DigitalOcean App Platform

Remember to:
1. Add real Stripe keys
2. Update `NEXTAUTH_URL`
3. Remove demo purchase endpoint
4. Set up Stripe webhooks

## 📝 License

MIT

## 👨‍💻 Author

Built for the OneClick AI Agent project
