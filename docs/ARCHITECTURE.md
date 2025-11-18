# Architecture Overview

## System Design

The Meme Signal Propagation Lab is built as a modular, extensible analytics platform with clear separation of concerns and multiple integration points.

```
┌─────────────────────────────────────────────────────────────────┐
│                         Client Layer                            │
│  (Next.js Web UI, External Integrations, CLI)                  │
└──────────────────────┬──────────────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────────────┐
│                      API Layer                                  │
│  ┌──────────┬──────────┬──────────┬──────────┬─────────────┐  │
│  │ Memes    │ Occur.   │ Metrics  │ Colls    │ Tags/Rels   │  │
│  │ Routes   │ Routes   │ Routes   │ Routes   │ Routes      │  │
│  └──────────┴──────────┴──────────┴──────────┴─────────────┘  │
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │         Middleware (Logging, Metrics, Errors)           │    │
│  └────────────────────────────────────────────────────────┘    │
└──────────────────────┬──────────────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────────────┐
│                    Domain Layer                                 │
│  ┌──────────┬──────────┬──────────┬──────────────────────┐    │
│  │ Business │ Metrics  │ Event    │ Adapter Interfaces   │    │
│  │ Logic    │ Compute  │ System   │ (Notification, etc)  │    │
│  └──────────┴──────────┴──────────┴──────────────────────┘    │
└──────────────────────┬──────────────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────────────┐
│                  Data Access Layer                              │
│  ┌────────────────────────────────────────────────────────┐    │
│  │               Prisma ORM Client                         │    │
│  └────────────────────────────────────────────────────────┘    │
└──────────────────────┬──────────────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────────────┐
│                   PostgreSQL Database                           │
│  (11 Tables, Enums, Indexes, Relations)                        │
└─────────────────────────────────────────────────────────────────┘
```

## Domain Model

### Core Entities

**MemeDefinition** - The tracked linguistic pattern
- Contains: phrase, description, status, visibility, cultural context
- Relations: occurrences, metrics, tags, collections, parent/child relationships

**MemeOccurrence** - Individual usage instance
- Contains: variant text, timestamp, source info, user, sentiment
- Relations: meme, user

**MemeMetricSnapshot** - Point-in-time analytics
- Contains: counts, diversity score, computed metrics
- Relations: meme

### Extended Entities (Phase 3)

**UserProfile** - User adoption tracking
- Contains: username, influence score, external ID mapping
- Relations: occurrences, collections

**MemeTag** - Categorization system
- Contains: name, slug, color, description
- Relations: meme assignments (many-to-many)

**MemeCollection** - Curated groupings
- Contains: name, description, visibility, creator
- Relations: memes (many-to-many), creator (user)

**MemeRelationship** - Evolution tracking
- Contains: parent, child, type (EVOLVED_FROM, VARIANT_OF, etc.), strength
- Relations: parent meme, child meme

**ExportJob** - Async data export
- Contains: format, status, filters, result URL
- Used for: CSV/JSON/Parquet exports

## Directory Structure

```
src/
├── index.ts                    # Server entry point
├── lib/                        # Shared utilities
│   ├── db.ts                   # Prisma client singleton
│   ├── config.ts               # Environment configuration
│   ├── logger.ts               # Structured logging
│   ├── metrics.ts              # Metrics instrumentation
│   ├── events.ts               # Domain event system
│   └── adapters/               # Extension interfaces
│       ├── notification.adapter.ts
│       ├── export.adapter.ts
│       └── external-source.adapter.ts
├── routes/                     # API route handlers
│   ├── meme-definitions.ts
│   ├── meme-occurrences.ts
│   ├── metrics.ts
│   ├── collections.ts
│   ├── tags.ts
│   ├── relationships.ts
│   └── users.ts
├── schemas/                    # Zod validation schemas
│   ├── meme.schema.ts
│   ├── collection.schema.ts
│   ├── tag.schema.ts
│   ├── relationship.schema.ts
│   └── user.schema.ts
├── jobs/                       # Background jobs
│   ├── compute-metrics.ts      # Metrics calculation
│   └── cron.ts                 # Scheduled jobs
├── scripts/                    # CLI scripts
│   └── seed.ts                 # Database seeding
├── cli/                        # CLI tool
│   └── index.ts                # memelab command
└── test/                       # Test suite
    ├── setup.ts                # Test utilities
    ├── api.test.ts             # API tests
    ├── metrics-job.test.ts     # Job tests
    ├── collections.test.ts     # Collection tests
    ├── relationships.test.ts   # Relationship tests
    ├── events.test.ts          # Event system tests
    └── adapters.test.ts        # Adapter tests
```

## Data Flow

### Occurrence Logging Flow

```
1. POST /api/occurrences
   ↓
2. Validation (Zod schema)
   ↓
3. Resolve meme (by ID or key)
   ↓
4. Create occurrence record
   ↓
5. Emit occurrence.logged event
   ↓
6. Event handlers (notifications, etc.)
   ↓
7. Return occurrence with meme details
```

### Metrics Computation Flow

```
1. Trigger: Manual or scheduled (cron)
   ↓
2. For each meme:
   a. Query all occurrences
   b. Calculate:
      - Total count
      - Unique users
      - Unique variants
      - Diversity score
      - Community spread
      - Source breakdown
   c. Compute growth rate vs. last snapshot
   d. Create MemeMetricSnapshot
   ↓
3. Emit metrics.computed event
   ↓
4. Return summary
```

### Collection Management Flow

```
1. POST /api/collections
   ↓
2. Create collection
   ↓
3. POST /api/collections/:id/memes
   ↓
4. Create CollectionMeme link
   ↓
5. Emit collection.updated event
   ↓
6. Return enriched collection
```

## Extension Points

### 1. Event System

Subscribe to domain events for custom behavior:

```typescript
import { eventBus } from './lib/events';

eventBus.on('meme.created', async (event) => {
  // Custom logic: send notification, log to analytics, etc.
  console.log('New meme created:', event.data);
});
```

### 2. Notification Adapter

Implement `INotificationAdapter` for custom notifications:

```typescript
import { INotificationAdapter, setNotificationAdapter } from './lib/adapters/notification.adapter';

class SlackNotificationAdapter implements INotificationAdapter {
  async send(payload) {
    // Send to Slack webhook
  }
}

setNotificationAdapter(new SlackNotificationAdapter());
```

### 3. Export Adapter

Implement `IExportAdapter` for custom export destinations:

```typescript
import { IExportAdapter, setExportAdapter } from './lib/adapters/export.adapter';

class S3ExportAdapter implements IExportAdapter {
  async export(data, options) {
    // Upload to S3 and return URL
  }
}

setExportAdapter(new S3ExportAdapter());
```

### 4. External Source Adapter

Implement `IExternalSourceAdapter` to pull data from Discord, Slack, etc.:

```typescript
import { IExternalSourceAdapter, registerSourceAdapter } from './lib/adapters/external-source.adapter';

class DiscordAdapter implements IExternalSourceAdapter {
  async connect() { /* ... */ }
  async fetchMessages(channelId, since) { /* ... */ }
  subscribeToChannel(channelId, callback) { /* ... */ }
}

registerSourceAdapter('discord', new DiscordAdapter(token));
```

## Observability

### Logging

Structured logging via `lib/logger.ts`:

```typescript
import { logger } from './lib/logger';

logger.info('Operation started', { userId, operation });
logger.error('Operation failed', error, { userId, operation });
```

Logs include:
- Timestamp
- Log level
- Message
- Contextual data (structured JSON)
- Error details (message, stack, code)

### Metrics

Instrumentation via `lib/metrics.ts`:

```typescript
import { metrics } from './lib/metrics';

metrics.incrementCounter('operation_count', { type: 'create' });
metrics.recordHistogram('operation_duration_ms', duration);
```

Access metrics at `/metrics` endpoint.

### Health Checks

`/health` endpoint provides:
- Overall status
- Database connectivity
- Version info
- Timestamp

## Security Considerations

### Current State (Development)
- No authentication/authorization
- CORS allow all origins
- No rate limiting
- No input sanitization beyond type validation

### Production Recommendations
1. **Authentication**: Implement API keys or JWT
2. **Authorization**: Role-based access control (RBAC)
3. **Rate Limiting**: Per-user or per-IP limits
4. **Input Sanitization**: XSS prevention, SQL injection (Prisma handles)
5. **CORS**: Restrict to known origins
6. **HTTPS**: Enforce TLS in production
7. **Secrets Management**: Use environment variables or secret managers
8. **Audit Logging**: Track all write operations

## Performance Considerations

### Database Indexes

Strategically placed on:
- `MemeDefinition`: key, seedTs, status, creatorId
- `MemeOccurrence`: (memeId, ts), (userId, ts), (communityId, ts), sourceType
- `MemeMetricSnapshot`: (memeId, takenAt), takenAt
- `MemeTag`: slug
- `MemeCollection`: slug, creatorId

### Query Optimization

- Use `include` for eager loading related data
- Implement pagination on list endpoints
- Use `_count` for efficient counting
- Index foreign keys

### Caching Strategies (Future)

- Cache metric snapshots (Redis)
- Cache frequently accessed memes
- Cache trending calculations
- CDN for static web assets

## Deployment Architecture

### Development

```
docker-compose.yml
├── postgres (port 5432)
└── app (port 3000, hot reload)
```

### Production (Recommended)

```
┌─────────────────┐
│   Load Balancer │
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
┌───▼──┐  ┌──▼───┐
│ App  │  │ App  │  (Multiple instances)
│ Node │  │ Node │
└───┬──┘  └──┬───┘
    │        │
    └────┬───┘
         │
    ┌────▼────────┐
    │  PostgreSQL │
    │  (Primary)  │
    └─────────────┘
```

### Scaling Considerations

**Horizontal Scaling**:
- Stateless API servers (can run multiple instances)
- Use connection pooling for database
- External session storage (Redis) if needed

**Vertical Scaling**:
- PostgreSQL can handle millions of occurrences
- Optimize queries as data grows
- Consider read replicas for analytics

**Background Jobs**:
- Run metrics computation on separate worker nodes
- Use job queue (Bull, BullMQ) for async processing
- Schedule via cron or orchestrator (Kubernetes CronJob)

## Technology Decisions

### Why Fastify?
- Fast, low overhead
- Excellent TypeScript support
- Plugin architecture
- Schema-based validation

### Why Prisma?
- Type-safe database queries
- Excellent migrations
- Cross-database support
- Developer experience

### Why PostgreSQL?
- JSONB for flexible metadata
- Strong consistency
- Excellent indexing
- Mature ecosystem

### Why Next.js?
- React Server Components
- Built-in routing
- Easy deployment
- Developer experience

## Future Enhancements

See `docs/ROADMAP.md` for detailed roadmap.

High-level areas:
1. **Real-time**: WebSocket support for live updates
2. **AI/ML**: Sentiment analysis, meme prediction, auto-tagging
3. **Multi-tenancy**: Support multiple communities in one instance
4. **Advanced Analytics**: Network graphs, influence mapping
5. **Integrations**: Native Discord/Slack bots, Zapier webhooks
6. **Collaboration**: User roles, permissions, teams
