# OneClick Website Setup Guide

## ✅ What's Built

A complete landing page and dashboard for VS Code extension OAuth/payment system, similar to cline.bot.

### Features Implemented:
1. **Authentication** - Email/password signup & login (NextAuth)
2. **Dashboard** - Credits balance, usage stats, API key management
3. **API Keys** - Generate/revoke keys for VS Code extension
4. **Credits System** - Purchase credits, track usage
5. **AI Gateway API** - `/api/extension/chat` endpoint for VS Code extension
6. **Payment Integration** - Stripe checkout (with demo mode for development)

## 🚀 Getting Started

### 1. Database (Already Done ✓)
```bash
# Supabase PostgreSQL is connected
# Tables created: User, ApiKey, Transaction, AiRequest
```

### 2. Environment Variables (Already Done ✓)
Located at `.env`:
- `DATABASE_URL` - Supabase connection (transaction pooler)
- `DIRECT_URL` - Supabase direct connection (for migrations)
- `NEXTAUTH_URL` - http://localhost:3000
- `NEXTAUTH_SECRET` - Auth secret key
- `BIFROST_URL` - http://localhost:8080/v1 (your AI gateway)

### 3. Run Development Server (Already Running ✓)
```bash
npm run dev
```
Visit: http://localhost:3000

## 📝 Testing the Flow

### Step 1: Sign Up
1. Go to http://localhost:3000
2. Click "Get Started" → Sign up
3. Create account (gets 10 free credits automatically)

### Step 2: Dashboard
1. After signup, redirected to http://localhost:3000/dashboard
2. View your credits balance (10.00)
3. See empty API keys list

### Step 3: Create API Key
1. Click "New Key" button
2. Name it: "VS Code - Test"
3. Copy the generated key (starts with `onc_...`)

### Step 4: Buy Credits (Demo Mode)
1. Click "Buy Credits" button
2. Choose any package (Starter, Pro, Enterprise)
3. Since Stripe isn't configured, it uses demo mode (FREE)
4. Credits added instantly!

### Step 5: Test API (Using curl)
```bash
# Check key validity
curl -H "Authorization: Bearer onc_your_key_here" \
  http://localhost:3000/api/extension/chat

# Make AI request
curl -X POST http://localhost:3000/api/extension/chat \
  -H "Authorization: Bearer onc_your_key_here" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-4o-mini",
    "messages": [{"role": "user", "content": "Hello!"}],
    "stream": false
  }'
```

## 🔌 VS Code Extension Integration

Your VS Code extension should:

1. **Store API Key** - Save user's OneClick API key in settings
2. **Make Requests** - Send to `http://localhost:3000/api/extension/chat`
3. **Handle Responses** - Check `usage.creditsRemaining` in response

### Example Request Format:
```typescript
const response = await fetch('http://localhost:3000/api/extension/chat', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${apiKey}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: 'You are a helpful coding assistant' },
      { role: 'user', content: userPrompt }
    ],
    stream: false,
    language: 'typescript'
  })
});

const data = await response.json();
// data.usage.creditsUsed
// data.usage.creditsRemaining
```

## 💳 Stripe Setup (For Production)

1. Get Stripe keys from https://dashboard.stripe.com/apikeys
2. Add to `.env`:
   ```
   STRIPE_SECRET_KEY=sk_live_...
   STRIPE_PUBLISHABLE_KEY=pk_live_...
   ```
3. Set up webhook endpoint: `/api/stripe/webhook`
4. Add webhook secret:
   ```
   STRIPE_WEBHOOK_SECRET=whsec_...
   ```
5. Remove demo purchase endpoint in production

## 📊 Architecture Flow

```
User (Browser)
  ↓
OneClick Website (localhost:3000)
  - Signup/Login: /signup, /login
  - Dashboard: /dashboard
  - Buy Credits: /credits
  ↓
VS Code Extension
  - Stores API key from dashboard
  - Sends prompts to OneClick API
  ↓
OneClick API (/api/extension/chat)
  - Validates API key
  - Checks credits (402 if insufficient)
  - Proxies to Bifrost
  ↓
Bifrost (localhost:8080)
  - Routes to OpenAI/Claude/Gemini
  ↓
Response flows back with:
  - AI response
  - Credits used
  - Credits remaining
```

## 📁 Project Structure

```
/app
  /api
    /auth
      /[...nextauth]/route.ts - NextAuth handler
      /signup/route.ts - User registration
    /keys
      /generate/route.ts - Create API key
      /revoke/route.ts - Revoke API key
    /extension
      /chat/route.ts - 🔥 Main endpoint for VS Code
    /stripe
      /checkout/route.ts - Create Stripe session
      /webhook/route.ts - Process payments
    /credits
      /demo-purchase/route.ts - Demo credits (dev only)
  /dashboard - User dashboard
  /credits - Buy credits page
  /signup - Sign up page
  /login - Login page
  /api-docs - API documentation
  page.tsx - Landing page (cline.bot style)
/lib
  auth.ts - NextAuth config
  prisma.ts - Database client
/prisma
  schema.prisma - Database schema
/components
  providers.tsx - Session provider
```

## 🎯 API Endpoints

### For Users (Browser):
- `POST /api/auth/signup` - Create account
- `GET/POST /api/auth/[...nextauth]` - NextAuth routes
- `POST /api/keys/generate` - Generate API key (requires auth)
- `POST /api/keys/revoke` - Revoke API key (requires auth)
- `POST /api/stripe/checkout` - Create checkout session
- `POST /api/credits/demo-purchase` - Add demo credits (dev only)

### For VS Code Extension:
- `POST /api/extension/chat` - Send AI request
- `GET /api/extension/chat` - Check key validity & balance

## 💰 Credit Pricing

| Model | Cost per 1K tokens |
|-------|-------------------|
| GPT-4o | 0.5 credits |
| GPT-4o-mini | 0.1 credits |
| Claude 3.5 Sonnet | 0.4 credits |
| Claude 3.5 Haiku | 0.08 credits |
| Gemini 2.0 Flash | 0.05 credits |

### Credit Packages:
- **Starter**: $10 = 100 credits ($0.10/credit)
- **Pro**: $40 = 500 credits ($0.08/credit) - 20% bonus
- **Enterprise**: $120 = 2000 credits ($0.06/credit) - 40% bonus

## 🐛 Troubleshooting

### "Insufficient credits" error
- User needs to buy more credits from /credits page

### "Invalid API key" error
- Key might be revoked
- Check in dashboard that key is active

### Bifrost connection error
- Make sure Bifrost is running on http://localhost:8080
- Check `BIFROST_URL` in .env

### Database connection error
- Verify Supabase credentials in .env
- Check both `DATABASE_URL` and `DIRECT_URL`

## 🚢 Deployment (Future)

1. Deploy to Vercel/Railway/DigitalOcean
2. Update `NEXTAUTH_URL` to production domain
3. Add real Stripe keys
4. Remove demo purchase endpoint
5. Update VS Code extension to use production URL
6. Set up proper error monitoring (Sentry)

## 📚 Next Steps

1. **VS Code Extension**: Update to use OneClick API
2. **Stripe**: Add real keys for production
3. **Email**: Add email verification (optional)
4. **Analytics**: Track usage patterns
5. **Admin Panel**: Manage users, view stats
6. **Rate Limiting**: Add rate limits to prevent abuse
7. **OAuth Providers**: Add Google/GitHub login (optional)

## 🎉 Current Status

✅ All core features implemented and working!
✅ Database connected (Supabase)
✅ Dev server running at http://localhost:3000
✅ Bifrost running at http://localhost:8080
✅ Ready for VS Code extension integration

**You can now sign up, get API keys, and start testing!**
