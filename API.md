# API Documentation

## Base URL

```
http://localhost:3000
```

## Authentication

Currently, no authentication is required. In production, you should implement API keys or OAuth.

## Response Format

All responses are JSON. Error responses follow this format:

```json
{
  "error": "Error message here",
  "details": "Optional additional details"
}
```

## Endpoints

### Meme Definitions

#### Create Meme Definition

```http
POST /api/memes
Content-Type: application/json

{
  "key": "test-meme",
  "phrase": "Test Phrase",
  "descriptionMarkdown": "# Description\n\nOptional markdown description",
  "metaJson": {
    "category": "greeting",
    "tags": ["morning", "crypto"]
  }
}
```

**Response:** `201 Created`

```json
{
  "id": "clx...",
  "key": "test-meme",
  "phrase": "Test Phrase",
  "descriptionMarkdown": "# Description...",
  "seedTs": "2024-01-01T00:00:00Z",
  "metaJson": {...},
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-01T00:00:00Z"
}
```

#### List All Memes

```http
GET /api/memes
```

**Response:** `200 OK`

```json
[
  {
    "id": "clx...",
    "key": "gm",
    "phrase": "gm",
    "_count": {
      "occurrences": 150,
      "metrics": 10
    },
    ...
  }
]
```

#### Get Meme by ID

```http
GET /api/memes/:id
```

#### Get Meme by Key

```http
GET /api/memes/key/:key
```

#### Update Meme

```http
PATCH /api/memes/:id
Content-Type: application/json

{
  "phrase": "Updated phrase",
  "descriptionMarkdown": "Updated description"
}
```

#### Delete Meme

```http
DELETE /api/memes/:id
```

**Response:** `204 No Content`

---

### Occurrences

#### Log Occurrence

```http
POST /api/occurrences
Content-Type: application/json

{
  "memeKey": "gm",
  "sourceType": "chat",
  "variantText": "GM everyone! 🌞",
  "communityId": "general",
  "sourceRef": "https://discord.com/channels/...",
  "metaJson": {
    "authorId": "user_123",
    "reactions": 5,
    "replies": 2
  },
  "ts": "2024-01-01T09:00:00Z"
}
```

**Alternative:** Use `memeId` instead of `memeKey`

**Response:** `201 Created`

```json
{
  "id": "clx...",
  "memeId": "clx...",
  "communityId": "general",
  "sourceType": "chat",
  "variantText": "GM everyone! 🌞",
  "ts": "2024-01-01T09:00:00Z",
  "meme": {
    "key": "gm",
    "phrase": "gm"
  },
  ...
}
```

#### Bulk Log Occurrences

```http
POST /api/occurrences/bulk
Content-Type: application/json

{
  "occurrences": [
    {
      "memeKey": "gm",
      "sourceType": "chat",
      "variantText": "gm!",
      "communityId": "general"
    },
    {
      "memeKey": "lets-go",
      "sourceType": "post",
      "variantText": "LET'S GO!",
      "communityId": "announcements"
    }
  ]
}
```

**Response:** `201 Created`

```json
{
  "created": 2
}
```

#### Get Occurrences

```http
GET /api/occurrences?memeId=xxx&communityId=general&sourceType=chat&limit=50&offset=0
```

**Query Parameters:**
- `memeId` (optional): Filter by meme ID
- `communityId` (optional): Filter by community
- `sourceType` (optional): Filter by source type (chat, post, video, other)
- `startDate` (optional): ISO 8601 datetime
- `endDate` (optional): ISO 8601 datetime
- `limit` (optional, default: 100, max: 1000)
- `offset` (optional, default: 0)

**Response:** `200 OK`

```json
{
  "data": [...],
  "pagination": {
    "total": 150,
    "limit": 50,
    "offset": 0,
    "hasMore": true
  }
}
```

---

### Metrics

#### Real-time Metrics

```http
GET /api/metrics/realtime/:memeId
```

**Response:** `200 OK`

```json
{
  "memeId": "clx...",
  "totalOccurrences": 150,
  "activeCommunities": 6,
  "diversityScore": 0.47,
  "sourceTypeBreakdown": [
    { "sourceType": "chat", "count": 100 },
    { "sourceType": "post", "count": 50 }
  ],
  "sampleSize": 100
}
```

#### Metric Snapshots

```http
GET /api/metrics/snapshots?memeId=xxx&limit=30
```

**Query Parameters:**
- `memeId` (required)
- `startDate` (optional): ISO 8601 datetime
- `endDate` (optional): ISO 8601 datetime
- `limit` (optional, default: 30, max: 100)

**Response:** `200 OK`

```json
[
  {
    "id": "clx...",
    "memeId": "clx...",
    "takenAt": "2024-01-01T00:00:00Z",
    "totalOccurrences": 150,
    "activeMembersCount": 45,
    "diversityScore": 0.47,
    "metaJson": {
      "uniqueVariants": 70,
      "communitiesActive": 6,
      "growthRate": 0.15
    }
  }
]
```

#### Latest Snapshot

```http
GET /api/metrics/latest/:memeId
```

#### Trending Memes

```http
GET /api/metrics/trending?hours=24&limit=10
```

**Query Parameters:**
- `hours` (optional, default: 24): Time window in hours
- `limit` (optional, default: 10): Number of results

**Response:** `200 OK`

```json
{
  "timeWindow": {
    "hours": 24,
    "since": "2024-01-01T00:00:00Z"
  },
  "trending": [
    {
      "meme": {
        "id": "clx...",
        "key": "lets-go",
        "phrase": "Let's go!",
        ...
      },
      "occurrencesInWindow": 45
    }
  ]
}
```

---

## Error Codes

- `200 OK`: Success
- `201 Created`: Resource created
- `204 No Content`: Success with no response body
- `400 Bad Request`: Validation error
- `404 Not Found`: Resource not found
- `500 Internal Server Error`: Server error

## Rate Limiting

Currently not implemented. Consider adding rate limiting in production.

## WebSocket Support

Not currently implemented. Future enhancement for real-time updates.
