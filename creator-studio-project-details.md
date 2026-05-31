# Creator Studio — Project Details

> AI-Powered YouTube Toolkit for Indian Creators
> Built on Replit · Published at replit.app

---

## Overview

Creator Studio is a fully public web app designed for YouTubers — especially Indian creators — to grow their channels using AI. Anyone can use the AI tools for free without signing in. A free account unlocks saving and tracking features.

---

## Product Features

### ✨ AI Tools (Free for Everyone — No Login Required)

| Tool | What it does |
|------|-------------|
| **Script Writer** | Writes a full YouTube script with Hook, Intro, Main Content, Story, CTA, Outro sections |
| **Title & SEO** | 5 optimised title options + 150-word description + 20 keyword tags |
| **Hook Generator** | 5 hook styles: Shocking, Question, Story, Bold, Hinglish |
| **Thumbnail Ideas** | 5 click-worthy visual concepts with colour palette suggestions |
| **Comment Replies** | Personalised replies to multiple viewer comments in bulk |

### 💾 Save & Track (Requires Free Account)

| Feature | What it does |
|---------|-------------|
| **Scripts Library** | Save all AI-generated or manually written scripts |
| **Ideas Bank** | Store video ideas with format tags (Tutorial, Vlog, Short, etc.) |
| **Brand Deals** | Track sponsorships with status (Pending → Negotiating → Confirmed → Completed) |
| **Upload Checklist** | 10-item pre-publish checklist (saves to browser for guests, syncs to account when signed in) |
| **Channel Profile** | Channel name, niche, subscriber count, upload frequency — used to personalise AI prompts |

### 🌐 Language / Script Styles

| Style | Description |
|-------|------------|
| **Standard English** | Clean, professional, global audience |
| **Hinglish** | Hindi + English mix — "arre yaar", "bhai", "matlab" |
| **Gen-Z Desi** | Slangy + Desi flavour — "no cap", "it's giving", "lowkey fire" |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Monorepo** | pnpm workspaces |
| **Runtime** | Node.js 24 |
| **Language** | TypeScript 5.9 (strict) |
| **Frontend** | React 19, Vite 7, Tailwind CSS 4 |
| **UI Components** | Radix UI primitives, Framer Motion |
| **Routing** | Wouter (client-side) |
| **State / Data Fetching** | TanStack Query v5 |
| **Backend** | Express 5 |
| **Database** | PostgreSQL + Drizzle ORM |
| **Validation** | Zod v4, drizzle-zod |
| **Auth** | Replit Auth (OpenID Connect / PKCE) |
| **AI** | OpenAI GPT-4o-mini |
| **API Spec** | OpenAPI 3.1 → Orval codegen (hooks + Zod schemas) |
| **Logging** | Pino (structured JSON logs) |
| **Build** | esbuild (CJS bundle for server) |
| **Hosting** | Replit (auto-deploy on publish) |

---

## Monorepo Structure

```
workspace/
├── artifacts/
│   ├── creator-studio/       # React + Vite frontend  (@workspace/creator-studio)
│   └── api-server/           # Express 5 backend      (@workspace/api-server)
├── lib/
│   ├── api-spec/             # OpenAPI spec + Orval config
│   ├── api-client-react/     # Generated TanStack Query hooks
│   ├── db/                   # Drizzle schema + DB client
│   └── replit-auth-web/      # Replit Auth React hook
├── scripts/                  # Utility scripts
├── pnpm-workspace.yaml       # Workspace + catalog pins
└── tsconfig.base.json        # Shared TypeScript config
```

---

## Database Schema

### `users`
| Column | Type | Notes |
|--------|------|-------|
| id | text | Primary key (Replit user ID) |
| email | text | User email |
| firstName | text | First name |
| lastName | text | Last name |
| profileImage | text | Avatar URL |
| createdAt | timestamp | Auto-set |

### `sessions`
| Column | Type | Notes |
|--------|------|-------|
| sid | text | Session ID (primary key) |
| sess | jsonb | Session data |
| expire | timestamp | Expiry time |

### `channel_profiles`
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | Primary key |
| userId | text | FK → users.id |
| name | text | Channel name |
| niche | text | e.g. Gaming, Tech, Finance |
| subs | text | Subscriber range |
| freq | text | Upload frequency |
| updatedAt | timestamp | Last updated |

### `scripts`
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | Primary key |
| userId | text | FK → users.id |
| title | text | Script title |
| topic | text | Video topic |
| tone | text | Tone style |
| content | text | Full script body |
| createdAt | timestamp | Auto-set |

### `ideas`
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | Primary key |
| userId | text | FK → users.id |
| title | text | Idea title |
| format | text | e.g. Tutorial, Vlog, Short |
| note | text | Optional notes |
| createdAt | timestamp | Auto-set |

### `deals`
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | Primary key |
| userId | text | FK → users.id |
| brand | text | Brand / company name |
| amount | text | Deal value (freeform) |
| type | text | Dedicated / Integration / Affiliate / Gifted / Social post |
| status | text | Pending / Negotiating / Confirmed / Completed / Declined |
| notes | text | Optional notes |
| createdAt | timestamp | Auto-set |

### `checklists`
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | Primary key |
| userId | text | FK → users.id (unique) |
| checks | boolean[] | Array of 10 checklist states |
| updatedAt | timestamp | Last updated |

---

## API Endpoints

### Auth
```
GET  /api/auth/user       — Get current logged-in user
GET  /api/login           — Start Replit OIDC login flow
GET  /api/callback        — OIDC callback handler
GET  /api/logout          — Log out and clear session
```

### AI (Public — No Auth Required)
```
POST /api/ai/generate     — Generate AI content
  Body: { tool: "script"|"seo"|"hook"|"thumb"|"replies", params: {...} }
```

### Creator (Auth Required)
```
GET  /api/channel         — Get channel profile
PUT  /api/channel         — Update channel profile

GET  /api/scripts         — List all saved scripts
POST /api/scripts         — Save a new script
DEL  /api/scripts/:id     — Delete a script

GET  /api/ideas           — List all saved ideas
POST /api/ideas           — Save a new idea
DEL  /api/ideas/:id       — Delete an idea

GET  /api/deals           — List all brand deals
POST /api/deals           — Create a deal
PATCH /api/deals/:id      — Update a deal (e.g. status change)
DEL  /api/deals/:id       — Delete a deal

GET  /api/checklist       — Get checklist state
PUT  /api/checklist       — Update checklist state

GET  /api/stats           — Dashboard stats (script count, idea count, deal count, checklist %)
```

---

## Key Source Files

| File | Purpose |
|------|---------|
| `artifacts/creator-studio/src/App.tsx` | Root routing, auth state, onboarding flow |
| `artifacts/creator-studio/src/components/Layout.tsx` | Sidebar (desktop) + mobile header + bottom nav |
| `artifacts/creator-studio/src/components/SignInPrompt.tsx` | Reusable "sign in to save" CTA |
| `artifacts/creator-studio/src/pages/Home.tsx` | Dashboard with stats, AI tools grid, save tools grid |
| `artifacts/creator-studio/src/pages/ScriptWriter.tsx` | AI write + manual write modes, language style picker |
| `artifacts/creator-studio/src/pages/SeoTool.tsx` | Title / description / tags generator |
| `artifacts/creator-studio/src/pages/HookGenerator.tsx` | 5-hook generator with copy cards |
| `artifacts/creator-studio/src/pages/ThumbnailIdeas.tsx` | 5 thumbnail concept cards |
| `artifacts/creator-studio/src/pages/CommentReplies.tsx` | Bulk comment reply generator |
| `artifacts/creator-studio/src/pages/ScriptsLibrary.tsx` | Saved scripts list + detail viewer |
| `artifacts/creator-studio/src/pages/IdeasBank.tsx` | Video ideas CRUD |
| `artifacts/creator-studio/src/pages/BrandDeals.tsx` | Brand deals tracker with inline status editor |
| `artifacts/creator-studio/src/pages/UploadChecklist.tsx` | 10-item checklist (localStorage for guests) |
| `artifacts/creator-studio/src/pages/Profile.tsx` | Account info + channel settings |
| `artifacts/api-server/src/routes/creator.ts` | All AI + CRUD routes, AI_PROMPTS, getLangInstruction() |
| `lib/api-spec/openapi.yaml` | OpenAPI 3.1 source of truth for API contract |
| `lib/db/src/schema/` | Drizzle ORM table definitions |

---

## Access & Auth Model

| User Type | What they can do |
|-----------|-----------------|
| **Guest (no account)** | Use all 5 AI tools freely, use Upload Checklist (saved in browser) |
| **Signed-in user** | Everything above + save scripts, ideas, brand deals, sync checklist across devices, set channel profile |

Sign-in is via **Replit Auth (OpenID Connect)** — free, no credit card required.

---

## Responsive Design

- **Mobile**: Full-screen layout, top header with back arrow, 5-tab bottom navigation
- **Desktop**: Left sidebar (64px) with grouped nav, user profile / sign-in at the bottom
- **Breakpoints**: Tailwind CSS responsive utilities (`sm:`, `md:`, `lg:`)

---

## Design System

| Token | Value |
|-------|-------|
| Primary colour | Violet / Purple gradient (`#8b5cf6` → `#ec4899`) |
| Background | Deep dark (`#0a0a0f`) |
| Card surface | `#111118` |
| Border | `#1e1e2e` |
| Font | System UI / Inter |
| Radius | `xl` (12px), `2xl` (16px) |
| Glow effect | `box-shadow: 0 0 20px rgba(139,92,246,0.3)` |

---

## Run Commands

```bash
# Start API server (port 8080)
pnpm --filter @workspace/api-server run dev

# Start frontend (port auto-assigned via $PORT)
pnpm --filter @workspace/creator-studio run dev

# Full typecheck
pnpm run typecheck

# Regenerate API hooks from OpenAPI spec
pnpm --filter @workspace/api-spec run codegen

# Push DB schema changes (dev only)
pnpm --filter @workspace/db run push
```

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `SESSION_SECRET` | Yes | Express session signing secret |
| `OPENAI_API_KEY` | Yes | OpenAI API key for GPT-4o-mini |
| `PORT` | Auto | Injected by Replit per service |
| `BASE_PATH` | Auto | Injected by Replit per artifact |

---

## Deployment

Hosted on **Replit** — auto-deployed via the Publish flow.

- Frontend is served by Vite dev server (development) or static build (production)
- Backend runs as a Node.js Express server on port 8080
- Both services are routed through Replit's reverse proxy (path-based routing)
- Database is Replit's managed PostgreSQL
- Production URL: `https://<project>.replit.app`

---

*Generated: May 2026*
