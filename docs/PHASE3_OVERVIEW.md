# Phase 3 Overview

## Repository Purpose

The **Meme Signal Propagation Lab** is a specialized analytics engine for tracking, measuring, and understanding how linguistic patterns (memes) spread through text-based communities. It solves the critical problem of **quantifying cultural adoption** in online spaces, enabling community builders, brand strategists, and researchers to:

- Identify which phrases authentically resonate vs. forced marketing
- Detect early signals of community sentiment shifts
- Optimize content timing and messaging based on organic usage patterns
- Measure the creative diversity and health of community culture

This repository serves as both a standalone analytics platform and a pluggable component within larger community management ecosystems.

## Current State

### Existing Features
- ✅ Core domain models: MemeDefinition, MemeOccurrence, MemeMetricSnapshot
- ✅ REST API with Fastify for CRUD operations and occurrence logging
- ✅ Metrics computation engine (diversity, adoption, spread analysis)
- ✅ Next.js web UI with dashboard and detail pages
- ✅ PostgreSQL persistence via Prisma ORM
- ✅ Docker Compose development environment
- ✅ Vitest test suite with API and job tests
- ✅ Seed data with 5 sample memes (gm, ship-it, based, lets-go, touch-grass)
- ✅ Comprehensive documentation (README, API docs, contributing guide)

### Current Limitations
- Single-dimensional tracking (no categorization, collections, or relationships)
- No user profile or activity tracking beyond metaJson
- Limited extensibility (no plugin system or adapters)
- Basic logging (console only)
- No export/import capabilities
- No meme evolution or relationship modeling
- Limited analytics (no sentiment, no predictions)
- No webhook or integration support
- Minimal CLI tooling

## Phase 3 Implementation Plan

### 1. Domain Expansion
**New Entities:**
- `MemeTag` - Categorization system (e.g., "greeting", "enthusiasm", "irony")
- `MemeCollection` - Curated groupings of related memes
- `MemeRelationship` - Track evolution (e.g., "gm" spawned "gn", "wagmi")
- `UserProfile` - Track individual adoption patterns and influence
- `MemeSnapshot` - Archived states for historical comparison
- `ExportJob` - Async data export tracking

**Enhanced Fields:**
- Status enums (draft, active, archived, sunset)
- Visibility controls (public, private, community-specific)
- Rich metadata (sentiment hints, cultural context tags)
- Audit trails (who created/modified)

### 2. Vertical Slices to Implement
1. **Collections Management Flow**
   - Create/list/update collections
   - Add/remove memes from collections
   - Collection-level analytics

2. **User Activity Tracking Flow**
   - Profile creation/management
   - Personal usage analytics
   - Influence scoring (who drives adoption)

3. **Meme Evolution Flow**
   - Define parent/child meme relationships
   - Track variant lineages
   - Visualize evolution trees

### 3. Extensibility & Integration
**Adapter Interfaces:**
- `INotificationAdapter` - Webhook notifications for events
- `IExportAdapter` - Export to CSV, JSON, Parquet
- `IExternalSourceAdapter` - Pull data from Discord, Slack, etc.
- `IAnalyticsAdapter` - Push metrics to external systems

**Event System:**
- Domain events (MemeCreated, OccurrenceLogged, MetricsComputed)
- Event handlers registry
- Async processing queue abstraction

**Plugin Registry:**
- Load custom analyzers
- Custom metric calculators
- Community-specific adapters

### 4. DX & Tooling
- CLI tool: `memelab` command for seeding, exports, admin tasks
- Enhanced scripts: format, typecheck, db:reset, db:backup
- Development fixtures and test data factories
- Interactive demo mode

### 5. Quality & Observability
- Structured logging with context (winston/pino)
- Metrics instrumentation (counters, histograms)
- Enhanced error types with error codes
- Request tracing IDs
- Health check endpoints with dependency status

### 6. Rich Seed Data & Scenarios
**Personas:**
- Early adopter (high diversity, trend setter)
- Echo chamber participant (low diversity, high frequency)
- Lurker (observer, occasional use)
- Cross-community influencer

**Scenarios:**
- Viral meme lifecycle (birth → peak → decline)
- Failed campaign (marketing phrase that didn't stick)
- Organic evolution (variant creation over time)
- Community fork (different communities diverge in usage)

### 7. Documentation Expansion
- Architecture decision records (ADRs)
- Domain modeling diagrams (entity relationships)
- Integration recipes (how to connect to auth, notifications, etc.)
- API versioning strategy
- Performance tuning guide
- Deployment patterns (single-tenant, multi-tenant)

## Success Criteria

After Phase 3, this repository should:
1. Support 8+ domain entities with rich relationships
2. Demonstrate 3+ complete vertical slices
3. Provide clear extension points for external systems
4. Have 50+ meaningful tests with >80% coverage
5. Include fixtures for 5+ realistic scenarios
6. Be documented well enough for a new engineer to contribute within 1 day
7. Be production-ready for real community deployments

## Timeline Estimate
- Domain expansion: ~30% of effort
- Vertical slices: ~25% of effort
- Extensibility layer: ~20% of effort
- Tests & fixtures: ~15% of effort
- Documentation: ~10% of effort
