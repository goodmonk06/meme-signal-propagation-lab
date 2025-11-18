# Meme Signal Propagation Lab 🧪

> サロン内でどんなフレーズや概念が「ミーム」として広がっているかを解析するシグナル伝播ラボ。

A sophisticated analytics platform for tracking how phrases, concepts, and cultural signals propagate through text-based communities. Built to measure adoption patterns, mutation rates, and fade-out cycles of community memes.

## 🎯 Purpose

This lab helps you understand **what resonates** with your community by tracking:

- **Adoption**: How quickly new phrases catch on
- **Mutation**: How language evolves and adapts across contexts
- **Fade-out**: When and why certain expressions lose momentum
- **Diversity**: How creatively members use shared language

## 🏗️ Architecture

```
┌─────────────────┐
│   Next.js UI    │  ← Visual analytics & timelines
│   (Port 3001)   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Fastify API    │  ← REST endpoints
│   (Port 3000)   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   PostgreSQL    │  ← Prisma ORM
│   (Port 5432)   │
└─────────────────┘
```

**Tech Stack:**
- Backend: Node.js + Fastify + TypeScript
- Database: PostgreSQL + Prisma ORM
- Frontend: Next.js 14 + React + Tailwind CSS
- Testing: Vitest
- Deployment: Docker + Docker Compose

## 📊 Domain Model

### MemeDefinition
The tracked phrase/concept.
```typescript
{
  id: string
  key: string              // URL-friendly identifier
  phrase: string           // Core phrase
  descriptionMarkdown: string
  seedTs: DateTime         // When tracking started
  metaJson: object         // Additional metadata
}
```

### MemeOccurrence
Each time a meme appears in the wild.
```typescript
{
  id: string
  memeId: string
  communityId: string      // Channel/community identifier
  sourceType: 'chat' | 'post' | 'video' | 'other'
  sourceRef: string        // URL or reference
  ts: DateTime
  variantText: string      // The actual usage
  metaJson: object         // Context (author, reactions, etc.)
}
```

### MemeMetricSnapshot
Periodic metric snapshots.
```typescript
{
  id: string
  memeId: string
  takenAt: DateTime
  totalOccurrences: number
  activeMembersCount: number
  diversityScore: number   // 0-1, unique variants / total
  metaJson: object
}
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Docker & Docker Compose
- npm or yarn

### 1. Clone & Install

```bash
git clone <repository-url>
cd meme-signal-propagation-lab

# Install backend dependencies
npm install

# Install frontend dependencies
cd web && npm install && cd ..
```

### 2. Start Services

```bash
# Start PostgreSQL
docker-compose up -d postgres

# Run migrations
npm run db:push

# Seed sample data
npm run db:seed
```

### 3. Run the Application

```bash
# Terminal 1: Start API server
npm run dev

# Terminal 2: Start web UI
cd web && npm run dev
```

Visit:
- **API**: http://localhost:3000
- **Web UI**: http://localhost:3001

## 📚 API Endpoints

### Meme Definitions

```bash
# Create a meme
POST /api/memes
{
  "key": "lets-go",
  "phrase": "Let's go!",
  "descriptionMarkdown": "Expression of enthusiasm"
}

# Get all memes
GET /api/memes

# Get meme by key
GET /api/memes/key/:key

# Update meme
PATCH /api/memes/:id

# Delete meme
DELETE /api/memes/:id
```

### Occurrences

```bash
# Log an occurrence
POST /api/occurrences
{
  "memeKey": "lets-go",
  "sourceType": "chat",
  "variantText": "LETS GOOO 🚀",
  "communityId": "general",
  "metaJson": {
    "authorId": "user123",
    "reactions": 5
  }
}

# Bulk log occurrences
POST /api/occurrences/bulk
{
  "occurrences": [...]
}

# Get occurrences (with filtering)
GET /api/occurrences?memeId=xxx&communityId=general&sourceType=chat
```

### Metrics

```bash
# Real-time metrics
GET /api/metrics/realtime/:memeId

# Metric snapshots
GET /api/metrics/snapshots?memeId=xxx&limit=30

# Latest snapshot
GET /api/metrics/latest/:memeId

# Trending memes
GET /api/metrics/trending?hours=24&limit=10
```

## 🔄 Metrics Computation

Run metrics computation jobs:

```bash
# One-time computation
npm run metrics:compute

# Start cron job (runs on interval)
tsx src/jobs/cron.ts
```

**Computed Metrics:**
- Total occurrences
- Active members (distinct users)
- Diversity score (variant richness)
- Community spread
- Source type breakdown
- Growth rate (vs. previous snapshot)

## 🧪 Testing

```bash
# Run tests
npm test

# With coverage
npm run test:coverage

# Watch mode
npm test -- --watch
```

## 🎨 Web UI Features

### Dashboard (`/`)
- Grid view of all tracked memes
- Quick stats: occurrences, snapshots
- Tracking duration

### Meme Detail Page (`/meme/:key`)
- Real-time metrics cards
- Historical trends chart (Line graph)
- Recent occurrences timeline
- Variant diversity visualization
- Community distribution

## 🔧 Development Scripts

```bash
# Backend
npm run dev           # Start dev server with hot reload
npm run build         # Build TypeScript
npm start             # Start production server
npm run db:generate   # Generate Prisma client
npm run db:migrate    # Run migrations
npm run db:push       # Push schema to DB
npm run db:seed       # Seed sample data
npm run db:studio     # Open Prisma Studio
npm test              # Run tests
npm run lint          # Lint code
npm run format        # Format code

# Frontend
cd web
npm run dev           # Start Next.js dev server
npm run build         # Build for production
npm start             # Start production server
```

## 🐳 Docker Deployment

### Development

```bash
docker-compose up
```

### Production

```bash
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

## 💡 How This Informs Branding & Content Strategy

### 1. **Identify Authentic Voice**

Track which phrases organically spread vs. forced campaigns. High diversity scores indicate genuine adoption, not echo chambers.

**Example**: If "ship it" has 0.7 diversity score, members are creatively adapting it (e.g., "shipped it yesterday", "time to ship", "shipping now"). This signals authentic cultural integration.

### 2. **Timing & Momentum**

Monitor fade-out patterns to refresh messaging before it goes stale. Growth rate metrics show when to double down vs. pivot.

**Example**: If occurrences plateau after 30 days, introduce a fresh variant or retire the phrase before it becomes cringe.

### 3. **Community Segmentation**

Track which memes resonate in which communities. `communityId` clustering reveals subcultural dynamics.

**Example**: "based" might thrive in #random but fall flat in #announcements, informing channel-specific content strategies.

### 4. **Content Calendar Optimization**

Use trending metrics (`/api/metrics/trending`) to schedule content around peak engagement windows.

**Example**: If "GM" spikes at 9 AM, schedule important announcements then when attention is highest.

### 5. **A/B Test Cultural Fit**

Seed multiple phrase variants and let the community select winners through usage.

**Example**: Test "let's go" vs. "LFG" vs. "ship it" for launch announcements. Track which naturally propagates.

### 6. **Member Engagement Signals**

`activeMembersCount` shows who's participating in culture creation. Low member count with high occurrences = few power users dominating.

**Example**: 200 occurrences from 5 users = insular. 200 from 80 users = healthy distributed culture.

### 7. **Brand Evolution Tracking**

Watch how your official messaging mutates in the wild. Variants reveal how members truly perceive your brand.

**Example**: Official phrase "We're building the future" becomes "building szn" in chat. This casual variant might be more authentic for social media.

### 8. **Crisis Detection**

Sudden spikes in negative meme adoption (e.g., "wen refund") signal community discontent before it becomes explicit.

**Example**: If "touch grass" usage triples, members might be subtly suggesting you're too online/out of touch.

## 🔮 Future Enhancements

- **Semantic clustering**: Group similar memes automatically
- **Sentiment analysis**: Track emotional valence of variants
- **Cross-community network analysis**: Map meme migration between channels
- **Predictive modeling**: Forecast which new phrases will go viral
- **Integration hooks**: Slack, Discord, Telegram bots for automatic logging
- **NLP-powered detection**: Auto-discover emerging memes from chat logs

## 📄 License

MIT

## 🤝 Contributing

Pull requests welcome! This is a lab for community analytics—let's experiment together.

---

**Built with ❤️ for communities that care about their culture.**
