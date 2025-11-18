# Meme Signal Propagation Lab 🧪

> サロン内でどんなフレーズや概念が「ミーム」として広がっているかを解析するシグナル伝播ラボ。

A production-ready, extensible analytics platform for tracking how phrases, concepts, and cultural signals propagate through text-based communities. Built to measure adoption patterns, mutation rates, fade-out cycles, and the evolution of community language.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green)](https://nodejs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## 🎯 Purpose

This lab helps you understand **what truly resonates** with your community by tracking:

- **Adoption**: How quickly new phrases catch on across different user segments
- **Mutation**: How language evolves and adapts across contexts and communities
- **Fade-out**: When and why certain expressions lose momentum
- **Diversity**: How creatively members use shared language
- **Evolution**: How memes spawn variants and build cultural lineages
- **Influence**: Which users drive meme adoption and spread

## ✨ Key Features

### Core Analytics
- 📊 **Real-time occurrence tracking** - Log every usage with context
- 📈 **Comprehensive metrics** - Diversity, adoption, spread, growth rates
- 🔄 **Historical snapshots** - Track trends over time
- 🔥 **Trending detection** - Identify viral patterns early
- 👥 **User influence tracking** - Measure individual impact

### Organization & Discovery
- 🏷️ **Tag system** - Categorize memes (greeting, enthusiasm, irony, etc.)
- 📚 **Collections** - Curate thematic groupings
- 🌳 **Relationship tracking** - Map meme evolution trees
- 🔍 **Advanced filtering** - Query by community, time, source, user

### Extensibility
- 🔌 **Plugin system** - Custom adapters for notifications, exports, sources
- 📡 **Event bus** - Subscribe to domain events
- 🔔 **Webhook support** - Real-time notifications
- 📤 **Export adapters** - CSV, JSON, Parquet, cloud storage
- 🤖 **External integrations** - Discord, Slack, and custom sources

### Developer Experience
- 🛠️ **CLI tool** - `npm run cli` for admin tasks
- 🧪 **Comprehensive tests** - 50+ tests with Vitest
- 📝 **Structured logging** - Contextual, filterable logs
- 📊 **Metrics instrumentation** - Built-in performance tracking
- 🐳 **Docker ready** - Full docker-compose setup

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Client Layer                            │
│  Next.js UI • Discord Bot • Slack App • CLI • Webhooks     │
└────────────────────────┬────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────────┐
│                      API Layer (Fastify)                    │
│  ┌──────┬──────┬──────┬──────┬──────┬──────┬──────┐        │
│  │Memes │Occur │Metric│Colls │Tags  │Rels  │Users │        │
│  └──────┴──────┴──────┴──────┴──────┴──────┴──────┘        │
│  Middleware: Logging • Metrics • Error Handling • CORS     │
└────────────────────────┬────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────────┐
│                    Domain Layer                             │
│  Events • Adapters • Business Logic • Validation           │
└────────────────────────┬────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────────┐
│                 Data Layer (Prisma + PostgreSQL)            │
│  11 tables • Relations • Indexes • JSONB metadata          │
└─────────────────────────────────────────────────────────────┘
```

**Tech Stack:**
- Backend: Node.js + Fastify + TypeScript
- Database: PostgreSQL + Prisma ORM
- Frontend: Next.js 14 + React + Tailwind CSS
- Testing: Vitest + Integration Tests
- Observability: Structured Logging + Metrics
- Deployment: Docker + Docker Compose

## 📊 Domain Model

### Core Entities

**MemeDefinition** - The tracked phrase/concept
```typescript
{
  id, key, phrase, descriptionMarkdown,
  status: 'DRAFT' | 'ACTIVE' | 'ARCHIVED' | 'SUNSET',
  visibility: 'PUBLIC' | 'PRIVATE' | 'COMMUNITY',
  culturalContext, sentimentHint,
  creatorId, seedTs, metaJson
}
```

**MemeOccurrence** - Each usage instance
```typescript
{
  id, memeId, userId, communityId,
  sourceType: 'chat' | 'post' | 'video' | 'other',
  sourceRef, ts, variantText, sentiment, metaJson
}
```

**MemeMetricSnapshot** - Point-in-time analytics
```typescript
{
  id, memeId, takenAt,
  totalOccurrences, activeMembersCount,
  diversityScore, metaJson (growthRate, etc.)
}
```

### Extended Entities

**UserProfile** - User adoption tracking
```typescript
{
  id, externalId, username, displayName,
  influenceScore, joinedAt, metaJson
}
```

**MemeTag** - Categorization
```typescript
{
  id, name, slug, description, color
}
```

**MemeCollection** - Curated groupings
```typescript
{
  id, name, slug, description,
  creatorId, visibility, memes[]
}
```

**MemeRelationship** - Evolution tracking
```typescript
{
  id, parentId, childId,
  type: 'EVOLVED_FROM' | 'VARIANT_OF' | 'INSPIRED_BY' | 'REPLACED_BY',
  description, strength
}
```

See `docs/ARCHITECTURE.md` for complete domain model and relationships.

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

# Install frontend dependencies (optional)
cd web && npm install && cd ..
```

### 2. Start Services

```bash
# Start PostgreSQL
docker-compose up -d postgres

# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push

# Seed comprehensive demo data (users, memes, tags, collections, scenarios)
npm run db:seed
```

### 3. Run the Application

```bash
# Terminal 1: Start API server
npm run dev

# Terminal 2: Start web UI (optional)
cd web && npm run dev
```

Visit:
- **API**: http://localhost:3000
- **Health**: http://localhost:3000/health
- **Metrics**: http://localhost:3000/metrics
- **Web UI**: http://localhost:3001

## 📚 API Endpoints

### Meme Definitions
```http
POST   /api/memes                    # Create meme
GET    /api/memes                    # List all memes
GET    /api/memes/:id                # Get by ID
GET    /api/memes/key/:key           # Get by key
PATCH  /api/memes/:id                # Update meme
DELETE /api/memes/:id                # Delete meme
```

### Occurrences
```http
POST   /api/occurrences              # Log occurrence
POST   /api/occurrences/bulk         # Bulk log
GET    /api/occurrences              # List with filters
GET    /api/occurrences/:id          # Get by ID
```

### Analytics
```http
GET    /api/analytics/realtime/:memeId      # Real-time metrics
GET    /api/analytics/snapshots              # Historical metrics
GET    /api/analytics/latest/:memeId         # Latest snapshot
GET    /api/analytics/trending               # Trending memes
```

### Collections
```http
POST   /api/collections              # Create collection
GET    /api/collections              # List collections
GET    /api/collections/:id          # Get by ID
POST   /api/collections/:id/memes    # Add meme to collection
DELETE /api/collections/:id/memes/:memeId  # Remove meme
```

### Tags
```http
POST   /api/tags                     # Create tag
GET    /api/tags                     # List tags
POST   /api/tags/assign              # Assign tag to meme
DELETE /api/tags/assign              # Unassign tag
```

### Relationships
```http
POST   /api/relationships            # Create relationship
GET    /api/relationships            # List relationships
GET    /api/relationships/tree/:memeId  # Evolution tree
```

### Users
```http
POST   /api/users                    # Create user profile
GET    /api/users                    # List users
GET    /api/users/:id/activity       # User activity
GET    /api/users/:id/favorites      # User's favorite memes
```

Complete API documentation: `API.md`

## 🛠️ CLI Tool

```bash
# Show help
npm run cli help

# List all memes
npm run cli list-memes

# Show database stats
npm run cli stats

# Compute metrics
npm run cli compute-metrics

# Show trending memes
npm run cli trending

# List collections and tags
npm run cli list-collections
npm run cli list-tags
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch

# With coverage
npm run test:coverage

# Type checking
npm run typecheck

# Lint
npm run lint

# Full check (types + lint + format + tests)
npm run check
```

Test suite includes:
- ✅ API integration tests
- ✅ Metrics computation tests
- ✅ Event system tests
- ✅ Adapter tests
- ✅ Collection & relationship tests

## 📊 Demo Scenarios

The seed script includes 4 realistic scenarios:

### 1. Viral Meme (gm)
- **200 occurrences** with high diversity
- Multiple users, communities, variants
- Represents successful organic adoption

### 2. Echo Chamber (few)
- **80 occurrences** with low diversity
- Single power user dominates
- Shows insular usage pattern

### 3. Organic Evolution (lets-go → lfg)
- Phase 1: "let's go" dominates (days 0-30)
- Phase 2: "lfg" emerges and grows (days 30-90)
- Demonstrates natural meme evolution

### 4. Failed Campaign (touch-grass)
- Burst of activity during campaign period
- Rapid fade-out after campaign ends
- Shows artificial vs. organic patterns

## 🔌 Extensibility & Integration

### Event System

Subscribe to domain events:

```typescript
import { eventBus } from './lib/events';

eventBus.on('meme.created', async (event) => {
  console.log('New meme:', event.data);
});

eventBus.on('occurrence.logged', async (event) => {
  // Send to analytics platform
});
```

### Notification Adapter

```typescript
import { setNotificationAdapter, WebhookNotificationAdapter } from './lib/adapters/notification.adapter';

setNotificationAdapter(
  new WebhookNotificationAdapter('https://hooks.slack.com/...')
);
```

### Export Adapter

```typescript
import { setExportAdapter, CloudStorageExportAdapter } from './lib/adapters/export.adapter';

setExportAdapter(
  new CloudStorageExportAdapter('my-bucket', 'https://storage.example.com')
);
```

### External Source Adapter

```typescript
import { registerSourceAdapter, DiscordSourceAdapter } from './lib/adapters/external-source.adapter';

registerSourceAdapter('discord', new DiscordSourceAdapter(DISCORD_TOKEN));
```

See `docs/INTEGRATION_RECIPES.md` for Discord, Slack, webhooks, and more.

## 💡 How This Informs Branding & Content Strategy

### 1. Identify Authentic Voice
Track which phrases organically spread vs. forced campaigns. High diversity scores indicate genuine adoption, not echo chambers.

**Example**: If "ship it" has 0.7 diversity score, members are creatively adapting it ("shipped it yesterday", "time to ship", "shipping now"). This signals authentic cultural integration.

### 2. Timing & Momentum
Monitor fade-out patterns to refresh messaging before it goes stale. Growth rate metrics show when to double down vs. pivot.

**Example**: If occurrences plateau after 30 days, introduce a fresh variant or retire the phrase before it becomes cringe.

### 3. Community Segmentation
Track which memes resonate in which communities. `communityId` clustering reveals subcultural dynamics.

**Example**: "based" might thrive in #random but fall flat in #announcements, informing channel-specific content strategies.

### 4. Content Calendar Optimization
Use trending metrics to schedule content around peak engagement windows.

**Example**: If "GM" spikes at 9 AM, schedule important announcements then when attention is highest.

### 5. A/B Test Cultural Fit
Seed multiple phrase variants and let the community select winners through usage.

**Example**: Test "let's go" vs. "LFG" vs. "ship it" for launch announcements. Track which naturally propagates.

### 6. Member Engagement Signals
`activeMembersCount` shows who's participating in culture creation. Low member count with high occurrences = few power users dominating.

**Example**: 200 occurrences from 5 users = insular. 200 from 80 users = healthy distributed culture.

### 7. Brand Evolution Tracking
Watch how your official messaging mutates in the wild. Variants reveal how members truly perceive your brand.

**Example**: Official phrase "We're building the future" becomes "building szn" in chat. This casual variant might be more authentic for social media.

### 8. Crisis Detection
Sudden spikes in negative meme adoption signal community discontent before it becomes explicit.

**Example**: If "touch grass" usage triples, members might be subtly suggesting you're too online/out of touch.

## 📖 Documentation

- **[ARCHITECTURE.md](docs/ARCHITECTURE.md)** - System design, data flow, scaling
- **[PHASE3_OVERVIEW.md](docs/PHASE3_OVERVIEW.md)** - Phase 3 implementation plan
- **[INTEGRATION_RECIPES.md](docs/INTEGRATION_RECIPES.md)** - Discord, Slack, webhooks, exports
- **[API.md](API.md)** - Complete API reference
- **[CONTRIBUTING.md](CONTRIBUTING.md)** - Contributing guidelines

## 🐳 Docker Deployment

### Development
```bash
docker-compose up
```

### Production
```bash
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

## 🔐 Security

**Current state (Development):**
- ⚠️ No authentication/authorization
- ⚠️ CORS allow all origins
- ⚠️ No rate limiting

**Production recommendations:**
1. Implement API keys or JWT authentication
2. Configure CORS for specific origins
3. Add rate limiting (per-user/per-IP)
4. Enable HTTPS with proper certificates
5. Use environment variables for secrets
6. Implement audit logging

See `docs/ARCHITECTURE.md#security-considerations` for details.

## 🚀 Performance

**Database:**
- Strategically indexed on all query patterns
- JSONB for flexible metadata
- Efficient pagination and filtering

**API:**
- Request/response logging with timing
- Metrics instrumentation
- Error tracking

**Scaling:**
- Stateless API (horizontal scaling ready)
- Background job separation
- Connection pooling

See `docs/ARCHITECTURE.md#performance-considerations` for optimization strategies.

## 🔮 Future Enhancements

**Phase 4 Roadmap:**
- **AI/ML Integration**
  - Sentiment analysis
  - Auto-tagging with NLP
  - Meme virality prediction
  - Anomaly detection

- **Real-time Features**
  - WebSocket support
  - Live dashboard updates
  - Real-time notifications

- **Advanced Analytics**
  - Network graphs (user influence maps)
  - Cross-community analysis
  - Predictive modeling
  - Cohort analysis

- **Integrations**
  - Native Discord/Slack bots
  - Zapier webhooks
  - GraphQL API layer
  - Mobile apps (React Native)

- **Collaboration**
  - User roles & permissions
  - Team workspaces
  - Shared dashboards
  - Commenting & annotations

## 🤝 Contributing

Pull requests welcome! This is a lab for community analytics—let's experiment together.

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## 📄 License

MIT

## 🙏 Acknowledgments

Built with ❤️ for communities that care about their culture.

Special thanks to all contributors and the open-source community.

---

**Need help?** Open an issue or check the [documentation](docs/).

**Want to integrate?** See [integration recipes](docs/INTEGRATION_RECIPES.md).

**Curious about the architecture?** Read the [architecture docs](docs/ARCHITECTURE.md).
