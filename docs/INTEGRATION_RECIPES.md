# Integration Recipes

This document provides practical examples of integrating the Meme Propagation Lab with common systems and workflows.

## Table of Contents

1. [Discord Bot Integration](#discord-bot-integration)
2. [Slack Integration](#slack-integration)
3. [Webhook Notifications](#webhook-notifications)
4. [Data Export to Analytics Platforms](#data-export-to-analytics-platforms)
5. [Authentication Integration](#authentication-integration)
6. [Real-time Dashboard Updates](#real-time-dashboard-updates)

---

## Discord Bot Integration

Auto-log meme occurrences from Discord messages.

### Setup

```typescript
// discord-integration.ts
import { Client, GatewayIntentBits } from 'discord.js';
import fetch from 'node-fetch';

const DISCORD_TOKEN = process.env.DISCORD_TOKEN;
const API_URL = process.env.API_URL || 'http://localhost:3000';

// Tracked memes and their patterns
const trackedMemes = [
  { key: 'gm', pattern: /\bgm\b/i },
  { key: 'lfg', pattern: /\blfg\b/i },
  { key: 'wagmi', pattern: /\bwagmi\b/i },
];

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

client.on('messageCreate', async (message) => {
  if (message.author.bot) return;

  const text = message.content;
  const detectedMemes = trackedMemes.filter((meme) => meme.pattern.test(text));

  for (const meme of detectedMemes) {
    await fetch(`${API_URL}/api/occurrences`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        memeKey: meme.key,
        userId: message.author.id,
        communityId: message.guild?.id,
        sourceType: 'chat',
        sourceRef: message.url,
        variantText: text,
        metaJson: {
          authorId: message.author.id,
          authorTag: message.author.tag,
          channelId: message.channelId,
          reactions: 0,
        },
      }),
    });
  }
});

client.login(DISCORD_TOKEN);
```

### Advanced: User Profile Sync

```typescript
client.on('messageCreate', async (message) => {
  // Ensure user profile exists
  await fetch(`${API_URL}/api/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      externalId: message.author.id,
      username: message.author.username,
      displayName: message.author.tag,
    }),
  });

  // Then log occurrence...
});
```

---

## Slack Integration

Track meme usage in Slack channels.

### Slack App Setup

1. Create a Slack App at api.slack.com/apps
2. Enable Event Subscriptions
3. Subscribe to `message.channels` event
4. Set request URL to your webhook endpoint

### Webhook Handler

```typescript
// slack-webhook.ts
import express from 'express';
import fetch from 'node-fetch';

const app = express();
app.use(express.json());

const API_URL = process.env.API_URL || 'http://localhost:3000';

app.post('/slack/events', async (req, res) => {
  const { type, challenge, event } = req.body;

  // Slack URL verification
  if (type === 'url_verification') {
    return res.json({ challenge });
  }

  if (event.type === 'message' && !event.bot_id) {
    const text = event.text;
    const detectedMemes = detectMemes(text);

    for (const meme of detectedMemes) {
      await fetch(`${API_URL}/api/occurrences`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          memeKey: meme.key,
          userId: event.user,
          communityId: event.channel,
          sourceType: 'chat',
          variantText: text,
          ts: new Date(parseFloat(event.ts) * 1000).toISOString(),
          metaJson: {
            channelId: event.channel,
            threadTs: event.thread_ts,
          },
        }),
      });
    }
  }

  res.json({ ok: true });
});

function detectMemes(text: string) {
  // Implementation from Discord example
}

app.listen(3001, () => console.log('Slack webhook ready on :3001'));
```

---

## Webhook Notifications

Send notifications when interesting events occur.

### Setup Webhook Notifications

```typescript
// setup-webhooks.ts
import { eventBus } from './lib/events';
import { setNotificationAdapter, WebhookNotificationAdapter } from './lib/adapters/notification.adapter';

const WEBHOOK_URL = process.env.WEBHOOK_URL || 'https://hooks.example.com/notify';

// Set up webhook adapter
setNotificationAdapter(new WebhookNotificationAdapter(WEBHOOK_URL));

// Configure event listeners
eventBus.on('meme.created', async (event) => {
  await getNotificationAdapter().send({
    title: 'New Meme Tracked',
    message: `Started tracking "${event.data.phrase}" (${event.data.key})`,
    data: event.data,
  });
});

eventBus.on('occurrence.bulk_logged', async (event) => {
  if (event.data.count > 50) {
    await getNotificationAdapter().send({
      title: 'High Activity Detected',
      message: `${event.data.count} occurrences logged in bulk`,
      data: { count: event.data.count },
    });
  }
});

eventBus.on('metrics.computed', async (event) => {
  const { meme, metrics } = event.data;

  if (metrics.growthRate && metrics.growthRate > 0.5) {
    await getNotificationAdapter().send({
      title: 'Viral Alert',
      message: `"${meme.phrase}" is trending (${(metrics.growthRate * 100).toFixed(0)}% growth)`,
      data: { meme, metrics },
    });
  }
});
```

---

## Data Export to Analytics Platforms

Export data to external analytics tools.

### Export to Google BigQuery

```typescript
// export-to-bigquery.ts
import { BigQuery } from '@google-cloud/bigquery';
import { prisma } from './lib/db';

const bigquery = new BigQuery();
const dataset = bigquery.dataset('meme_analytics');

async function exportOccurrences(since: Date) {
  const occurrences = await prisma.memeOccurrence.findMany({
    where: { ts: { gte: since } },
    include: { meme: true, user: true },
  });

  const rows = occurrences.map((occ) => ({
    occurrence_id: occ.id,
    meme_key: occ.meme.key,
    meme_phrase: occ.meme.phrase,
    user_id: occ.userId,
    community_id: occ.communityId,
    source_type: occ.sourceType,
    variant_text: occ.variantText,
    timestamp: occ.ts.toISOString(),
    sentiment: occ.sentiment,
  }));

  await dataset.table('occurrences').insert(rows);

  console.log(`Exported ${rows.length} occurrences to BigQuery`);
}

// Run daily
setInterval(() => {
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
  exportOccurrences(yesterday);
}, 24 * 60 * 60 * 1000);
```

### Export to CSV for Excel/Sheets

```typescript
// export-csv.ts
import { getExportAdapter } from './lib/adapters/export.adapter';
import { prisma } from './lib/db';

async function exportMemesToCSV() {
  const memes = await prisma.memeDefinition.findMany({
    include: {
      _count: {
        select: { occurrences: true },
      },
    },
  });

  const data = memes.map((meme) => ({
    key: meme.key,
    phrase: meme.phrase,
    status: meme.status,
    occurrences: meme._count.occurrences,
    created_at: meme.createdAt.toISOString(),
  }));

  const adapter = getExportAdapter();
  const result = await adapter.export(data, { format: 'csv' });

  // Save to file or send via email
  await fs.writeFile('memes-export.csv', result.data as string);
}
```

---

## Authentication Integration

Integrate with your auth system.

### Fastify JWT Plugin

```typescript
// auth-integration.ts
import Fastify from 'fastify';
import jwt from '@fastify/jwt';

const fastify = Fastify();

fastify.register(jwt, {
  secret: process.env.JWT_SECRET!,
});

// Auth decorator
fastify.decorate('authenticate', async (request, reply) => {
  try {
    await request.jwtVerify();
  } catch (err) {
    reply.code(401).send({ error: 'Unauthorized' });
  }
});

// Protected routes
fastify.register(async (protectedRoutes) => {
  protectedRoutes.addHook('onRequest', fastify.authenticate);

  protectedRoutes.post('/api/memes', async (request, reply) => {
    const userId = request.user.sub; // From JWT
    // Create meme with userId as creatorId...
  });
});
```

### API Key Authentication

```typescript
// api-key-auth.ts
fastify.addHook('onRequest', async (request, reply) => {
  const apiKey = request.headers['x-api-key'];

  if (!apiKey) {
    reply.code(401).send({ error: 'API key required' });
    return;
  }

  const validKey = await prisma.apiKey.findUnique({
    where: { key: apiKey as string },
  });

  if (!validKey || !validKey.active) {
    reply.code(401).send({ error: 'Invalid API key' });
    return;
  }

  request.userId = validKey.userId;
});
```

---

## Real-time Dashboard Updates

Stream updates to web dashboard.

### Server-Sent Events (SSE)

```typescript
// sse-route.ts
fastify.get('/api/stream/occurrences', async (request, reply) => {
  reply.raw.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
  });

  const handler = (event: any) => {
    reply.raw.write(`data: ${JSON.stringify(event.data)}\n\n`);
  };

  eventBus.on('occurrence.logged', handler);

  request.raw.on('close', () => {
    eventBus.off('occurrence.logged', handler);
  });
});
```

### Client-side (React)

```typescript
// useOccurrenceStream.ts
import { useEffect, useState } from 'react';

export function useOccurrenceStream() {
  const [occurrences, setOccurrences] = useState([]);

  useEffect(() => {
    const eventSource = new EventSource('http://localhost:3000/api/stream/occurrences');

    eventSource.onmessage = (event) => {
      const occurrence = JSON.parse(event.data);
      setOccurrences((prev) => [occurrence, ...prev].slice(0, 50));
    };

    return () => eventSource.close();
  }, []);

  return occurrences;
}
```

---

## Automated Reporting

Generate and email weekly reports.

### Weekly Summary Email

```typescript
// weekly-report.ts
import nodemailer from 'nodemailer';
import { prisma } from './lib/db';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

async function sendWeeklyReport() {
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [totalOccurrences, topMemes, newUsers] = await Promise.all([
    prisma.memeOccurrence.count({ where: { ts: { gte: weekAgo } } }),
    prisma.memeOccurrence.groupBy({
      by: ['memeId'],
      where: { ts: { gte: weekAgo } },
      _count: true,
      orderBy: { _count: { memeId: 'desc' } },
      take: 5,
    }),
    prisma.userProfile.count({ where: { createdAt: { gte: weekAgo } } }),
  ]);

  const html = `
    <h1>Weekly Meme Analytics Report</h1>
    <p>Total occurrences this week: ${totalOccurrences}</p>
    <p>New users: ${newUsers}</p>
    <h2>Top 5 Trending Memes</h2>
    <ul>
      ${topMemes.map((m) => `<li>${m.memeId}: ${m._count} occurrences</li>`).join('')}
    </ul>
  `;

  await transporter.sendMail({
    from: process.env.FROM_EMAIL,
    to: process.env.REPORT_EMAIL,
    subject: 'Weekly Meme Analytics Report',
    html,
  });
}

// Schedule weekly
const cron = require('node-cron');
cron.schedule('0 9 * * 1', sendWeeklyReport); // Every Monday at 9 AM
```

---

## Multi-tenancy Setup

Support multiple communities in one instance.

```typescript
// tenant-middleware.ts
fastify.addHook('onRequest', async (request, reply) => {
  const tenantId = request.headers['x-tenant-id'];

  if (!tenantId) {
    reply.code(400).send({ error: 'Tenant ID required' });
    return;
  }

  // Store tenant context
  request.tenantId = tenantId as string;
});

// Filter queries by tenant
const memes = await prisma.memeDefinition.findMany({
  where: {
    communityScope: request.tenantId,
  },
});
```

---

## Next Steps

- Review `/docs/ARCHITECTURE.md` for system design details
- Check `/docs/API_REFERENCE.md` for complete API documentation
- See example implementations in `/examples` directory
