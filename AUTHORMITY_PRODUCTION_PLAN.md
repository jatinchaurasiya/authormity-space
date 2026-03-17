# 🚀 AUTHORMITY.SPACE - PRODUCTION BUILD PLAN

> Complete roadmap to build a LinkedIn content SAAS that beats Supergrow.ai

---

## 📋 EXECUTIVE SUMMARY

| Item | Details |
|------|---------|
| **Product** | Authormity.space - LinkedIn Content Platform |
| **Goal** | 14 features across 5 modules in 2 weeks |
| **Deployment** | Vercel (free tier) |
| **Domain** | authormity.space (you have on Hostinger) |
| **AI Model** | NVIDIA Kimi 2.5 (primary) |
| **Payments** | DodoPayments with webhooks |
| **Database** | Supabase |

---

## 🧠 BRAINSTORM: COMPLETE SYSTEM ARCHITECTURE

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           AUTHORMITY.SPACE ARCHITECTURE                     │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────┐     ┌─────────────┐     ┌─────────────┐                   │
│  │   BROWSER   │     │   VERCEL    │     │  SUPABASE   │                   │
│  │   (User)    │────▶│  (Next.js)  │────▶│ (Database)  │                   │
│  └─────────────┘     └──────┬──────┘     └─────────────┘                   │
│                            │                                                │
│         ┌──────────────────┼──────────────────┐                           │
│         ▼                  ▼                  ▼                            │
│  ┌─────────────┐   ┌─────────────┐   ┌─────────────┐                      │
│  │  LINKEDIN   │   │ NVIDIA NIM  │   │ DODOPAY-    │                      │
│  │     API     │   │  (Kimi 2.5) │   │   MENTS     │                      │
│  └─────────────┘   └─────────────┘   └─────────────┘                      │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 📦 WHAT EACH COMPONENT DOES

### 1. FRONTEND (Next.js 14 App Router)
- **Pages**: Landing, Dashboard, All 14 feature pages
- **Auth**: Supabase Auth (email + LinkedIn OAuth)
- **UI**: shadcn/ui + Tailwind CSS
- **State**: React hooks + Zustand for global state

### 2. BACKEND (Next.js API Routes)
- **/api/auth/***: Authentication endpoints
- **/api/linkedin/***: LinkedIn OAuth + posting
- **/api/ai/***: AI generation (Kimi 2.5)
- **/api/payments/***: DodoPayments checkout + webhooks
- **/api/swipe/*, /api/viral/*, etc.**: Feature APIs

### 3. DATABASE (Supabase)
- **profiles**: User profiles + subscription status
- **posts**: Created LinkedIn posts
- **swipe_files**: Saved inspiration posts
- **viral_posts**: Curated viral content
- **carousel_projects**: Saved carousel projects
- **engagement_queue**: Engagement contacts
- **top_commenters**: Tracked commenters
- **analytics**: Post performance data

### 4. AI ENGINE (NVIDIA Kimi 2.5)
- All 25+ prompts from PRD 7.2
- Temperature-controlled generation
- Voice profile injection

### 5. PAYMENTS (DodoPayments)
- Subscription checkout links
- Webhook handlers for events
- Customer management

---

## 📅 2-WEEK BUILD SCHEDULE

### WEEK 1: Foundation + Core Features

| Day | Focus | Deliverables |
|-----|-------|--------------|
| **Day 1** | Project Setup | Next.js init, folder structure, env config |
| **Day 2** | Database + Auth | Supabase schema, login page, LinkedIn OAuth |
| **Day 3** | AI Engine | NVIDIA NIM setup, prompt library, test generation |
| **Day 4** | Inspiration Module | Swipe Files UI + API |
| **Day 5** | Viral Posts | Viral Posts Discovery page + API |
| **Day 6** | Post Generator | Core AI post generation + 7 modes |
| **Day 7** | Voice Notes | Audio recording, transcription, generation |

### WEEK 2: Features + Payments + Deploy

| Day | Focus | Deliverables |
|-----|-------|--------------|
| **Day 8** | Carousel Maker | Slide generation, PDF export |
| **Day 9** | Scheduling | Calendar UI, auto-posting logic |
| **Day 10** | Analytics | Dashboard, per-post analytics |
| **Day 11** | Repurpose | YouTube, Blog, PDF → LinkedIn |
| **Day 12** | Engagement | Engage Feed, AI Comments, Top Commenters |
| **Day 13** | Payments | DodoPayments integration, webhooks |
| **Day 14** | Polish + Deploy | Testing, docs, Vercel deploy |

---

## 🗄️ DATABASE SCHEMA (from PRD 7.1)

```sql
-- Core tables needed:
profiles (id, email, linkedin_id, subscription_tier, voice_profile_json)
posts (id, user_id, content, published, linkedin_post_id, scheduled_at)
swipe_files (id, user_id, content, folder, tags, notes, times_used)
viral_posts (id, content, niche, content_type, engagement_tier)
carousel_projects (id, user_id, slides_json, template, brand_colors)
engagement_queue (id, user_id, person_name, linkedin_url, priority)
top_commenters (id, user_id, commenter_name, comment_count)
commenters_logs (id, commenter_id, post_id, comment_date)
comment_templates (id, user_id, label, content, intent)
analytics (id, user_id, post_id, impressions, likes, comments, shares)
subscriptions (id, user_id, dodo_subscription_id, status, current_period_end)
```

---

## 🔌 API ROUTES REQUIRED (from PRD 7.3)

| Route | Methods | Purpose |
|-------|---------|---------|
| `/api/auth/[...nextauth]` | GET, POST | LinkedIn OAuth |
| `/api/swipe` | GET, POST, DELETE | Swipe Files CRUD |
| `/api/viral` | GET | Viral posts list |
| `/api/viral/save` | POST | Save to swipe files |
| `/api/viral/breakdown` | POST | AI breakdown |
| `/api/voice-note` | POST | Transcribe audio |
| `/api/carousel` | POST, GET | Carousel projects |
| `/api/repurpose/youtube` | POST | YouTube → LinkedIn |
| `/api/repurpose/blog` | POST | Blog → LinkedIn |
| `/api/repurpose/pdf` | POST | PDF → LinkedIn |
| `/api/engage/queue` | GET, POST, PATCH | Engagement contacts |
| `/api/comments/generate` | POST | AI comment generation |
| `/api/commenters` | GET, POST, PATCH | Top commenters |
| `/api/payments/create-checkout` | POST | Create payment link |
| `/api/payments/webhook` | POST | DodoPayments webhooks |
| `/api/analytics/insights` | POST | AI weekly insights |

---

## 💳 DODOPAYMENTS INTEGRATION PLAN

### Checkout Flow
```
1. User clicks "Subscribe" button
2. Frontend calls /api/payments/create-checkout
3. Backend calls DodoPayments API → returns checkout URL
4. User redirected to DodoPayments to pay
5. DodoPayments redirects back to app?success
6. DodoPayments sends webhook to /api/payments/webhook
7. Backend verifies signature, activates subscription
8. User gets Pro features
```

### Webhook Events to Handle
| Event | Action |
|-------|--------|
| `payment.succeeded` | Activate Pro |
| `payment.failed` | Notify user |
| `subscription.active` | Grant access |
| `subscription.canceled` | Revoke at period end |
| `subscription.past_due` | Send reminder |

### Subscription Tiers
| Tier | Price | Features |
|------|-------|----------|
| **Free** | $0 | Swipe Files, Viral Posts (view), 10 AI posts/mo |
| **Pro** | $19/mo | All 14 features, unlimited AI posts |
| **Team** | $49/mo | Team sharing, 5 seats |

---

## 🤖 AI ENGINE - KIMI 2.5 INTEGRATION

### Configuration
```typescript
// lib/ai.ts
const nimiClient = new OpenAI({
  apiKey: process.env.NVIDIA_NIM_API_KEY,
  baseURL: process.env.NVIDIA_NIM_ENDPOINT || 'https://integrate.api.nvidia.com/v1'
});

// Example: Generate LinkedIn post
const response = await nimiClient.chat.completions.create({
  model: 'nvidia/llama-3.1-nemotron-70b-instruct', // or Kimi 2.5
  messages: [
    { role: 'system', content: voiceProfile },
    { role: 'user', content: prompt }
  ],
  temperature: 0.82,
  max_tokens: 1000
});
```

### All 25+ Prompts (from PRD 7.2)
- swipe_autotag, swipe_write_like
- viral_breakdown, viral_remix
- voice_clean, voice_to_post_full, voice_to_takeaways, voice_to_quote
- carousel_content, carousel_cover_alts
- best_time_suggest, pre_publish_check
- post_standard, post_story, post_opinion
- hook_rater, humanize_post
- weekly_insights, post_autopsy, pattern_detect
- yt_story_post, yt_takeaways, yt_quote_post
- blog_insight, blog_contrarian, blog_thread
- pdf_insight, pdf_stats_extract, pdf_stats_post
- comment_add_value, comment_agree_expand, comment_question, comment_disagree
- commenter_categorise, commenter_dm

---

## 🔧 VERCEL DEPLOYMENT CHECKLIST

### Pre-Deploy
- [ ] Set all environment variables in Vercel
- [ ] Add DOMAIN to Next.js config
- [ ] Test all API routes locally

### Deploy Steps
1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy
5. Test domain SSL

### Post-Deploy
- [ ] Configure DodoPayments webhook URL (https://authormity.space/api/payments/webhook)
- [ ] Test LinkedIn OAuth
- [ ] Run full feature test

---

## 📝 DOCUMENTATION TO CREATE

1. **README.md** - Setup + deployment guide
2. **ENV_EXAMPLE.md** - All environment variables
3. **API_DOCS.md** - API route documentation
4. **USER_GUIDE.md** - How to use each feature

---

## ⚠️ RISKS + MITIGATION

| Risk | Mitigation |
|------|------------|
| LinkedIn API changes | Build fallback (manual copy-paste) |
| DodoPayments issues | Use test mode first |
| Kimi 2.5 rate limits | Add OpenRouter fallback |
| 2-week timeline is tight | Prioritize core features, add polish later |
| Boss doesn't provide keys | Start with mock data, plug in later |

---

## ✅ READY TO BUILD

**All I need from you:**
1. Fill in the API keys (checklist above)
2. Say "START BUILDING"

**I'll deliver:**
- Full Next.js 14 application
- Complete Supabase schema
- All 14 features from PRD
- DodoPayments integration
- Vercel deployment instructions
- Documentation

**Memory system is active** - I'll never forget where we left off.

---

*Plan created: 2026-03-16*
*For: Boss*
*Status: Waiting for API keys to start*