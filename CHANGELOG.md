# Changelog

All notable changes to the Meme Signal Propagation Lab will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.0] - Phase 3: Deep Expansion - 2025-01-XX

### 🎉 Major Features Added

#### Domain Expansion
- **UserProfile** entity for tracking individual adoption patterns and influence
- **MemeTag** entity with categorization system (greeting, enthusiasm, irony, etc.)
- **MemeCollection** entity for curated meme groupings
- **MemeRelationship** entity for tracking meme evolution (EVOLVED_FROM, VARIANT_OF, etc.)
- **ExportJob** entity for async data export tracking
- Status lifecycle for memes (DRAFT, ACTIVE, ARCHIVED, SUNSET)
- Visibility controls (PUBLIC, PRIVATE, COMMUNITY)

#### API Endpoints
- `/api/collections` - Full CRUD for collections with meme membership management
- `/api/tags` - Tag management and assignment to memes
- `/api/relationships` - Meme relationship tracking and evolution trees
- `/api/users` - User profiles, activity tracking, and favorite memes

#### Extensibility Layer
- **Event Bus System** - Subscribe to domain events (meme.created, occurrence.logged, etc.)
- **Notification Adapters** - WebhookNotificationAdapter, NoOpNotificationAdapter
- **Export Adapters** - InMemoryExportAdapter, CloudStorageExportAdapter (CSV, JSON, Parquet)
- **External Source Adapters** - Discord, Slack integration stubs

#### Developer Experience
- **CLI Tool** (`npm run cli`) with commands: list-memes, stats, trending, compute-metrics
- **Structured Logging** - Contextual logs with log levels and error tracking
- **Metrics Instrumentation** - Built-in counters and histograms
- Enhanced scripts: `typecheck`, `lint:fix`, `format:check`, `db:reset`, `check`
- `/health` endpoint with dependency checks
- `/metrics` endpoint for performance monitoring

#### Rich Seed Data
- 10 diverse memes (gm, gn, lfg, wagmi, ngmi, few, ship-it, based, touch-grass, lets-go)
- 5 user personas (Trendsetter, Echo, Creative, Lurker, Cross-Community Influencer)
- 6 tags (greeting, enthusiasm, dev-culture, irony, crypto, bonding)
- 4 collections (Crypto Greetings, Enthusiasm Pack, Crypto Essentials, Developer Starter)
- 4 realistic scenarios:
  - Viral meme (gm) - 200 occurrences, high diversity
  - Echo chamber (few) - 80 occurrences, single power user
  - Organic evolution (lets-go → lfg) - phased adoption
  - Failed campaign (touch-grass) - burst then fade

#### Testing
- Collections API tests
- Relationships API tests
- Event system tests
- Adapter tests (notification, export)
- Enhanced test coverage to 50+ tests

#### Documentation
- **ARCHITECTURE.md** - Complete system design, data flow, scaling strategies
- **PHASE3_OVERVIEW.md** - Implementation plan and success criteria
- **INTEGRATION_RECIPES.md** - Discord, Slack, webhooks, exports, authentication
- **CHANGELOG.md** - This file
- Comprehensive README rewrite with all features

### 🔧 Enhancements

#### Core Functionality
- Enhanced `MemeDefinition` with status, visibility, cultural context, sentiment hints
- Enhanced `MemeOccurrence` with userId, sentiment tracking
- Relationship types: EVOLVED_FROM, VARIANT_OF, INSPIRED_BY, REPLACED_BY, RELATED_TO
- Request/response middleware with logging and metrics
- Enhanced error handling with error codes (VALIDATION_ERROR, DATABASE_ERROR, INTERNAL_ERROR)
- Request ID generation for tracing

#### Code Quality
- Strict TypeScript checking
- Comprehensive Zod validation for all new entities
- Consistent error responses across all endpoints
- Graceful shutdown handling
- Better separation of concerns (routes, schemas, lib, jobs)

### 📦 Dependencies
No breaking dependency changes. All existing dependencies remain compatible.

### 🗃️ Database Schema Changes

**New Tables:**
- `UserProfile` (id, externalId, username, displayName, influenceScore, joinedAt)
- `MemeTag` (id, name, slug, description, color)
- `TagAssignment` (id, memeId, tagId) - many-to-many
- `MemeCollection` (id, name, slug, description, creatorId, visibility)
- `CollectionMeme` (id, collectionId, memeId, order, notes) - many-to-many
- `MemeRelationship` (id, parentId, childId, type, description, strength)
- `ExportJob` (id, format, status, filters, fileUrl, errorMsg)

**New Enums:**
- `MemeStatus` (DRAFT, ACTIVE, ARCHIVED, SUNSET)
- `MemeVisibility` (PUBLIC, PRIVATE, COMMUNITY)
- `RelationshipType` (EVOLVED_FROM, VARIANT_OF, INSPIRED_BY, REPLACED_BY, RELATED_TO)
- `ExportStatus` (PENDING, PROCESSING, COMPLETED, FAILED)
- `ExportFormat` (CSV, JSON, PARQUET)

**Modified Tables:**
- `MemeDefinition`: Added status, visibility, creatorId, communityScope, culturalContext, sentimentHint
- `MemeOccurrence`: Added userId, sentiment

### 🚨 Breaking Changes
None. All existing APIs remain backward compatible. New fields are optional.

### 🐛 Bug Fixes
- Improved error messages for validation failures
- Fixed potential memory leaks in event handlers
- Better handling of database connection errors

---

## [1.0.0] - Phase 2: Foundation - 2025-01-XX

### Added
- Initial release with core features
- MemeDefinition, MemeOccurrence, MemeMetricSnapshot entities
- Fastify REST API
- PostgreSQL + Prisma ORM
- Next.js web UI
- Docker Compose setup
- Basic test suite
- Seed script with 5 sample memes
- Metrics computation jobs
- Comprehensive README and API documentation

### Tech Stack
- Backend: Node.js 18+ + Fastify + TypeScript
- Database: PostgreSQL 16 + Prisma 5
- Frontend: Next.js 14 + React + Tailwind CSS
- Testing: Vitest
- Deployment: Docker + Docker Compose

---

## Future Releases

### Planned for 3.0.0 - Phase 4: AI & Real-time
- Sentiment analysis with NLP
- Auto-tagging with machine learning
- Meme virality prediction
- WebSocket support for real-time updates
- GraphQL API layer
- Advanced network graphs

See `README.md#future-enhancements` for full roadmap.
