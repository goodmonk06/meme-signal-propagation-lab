import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import Fastify from 'fastify';
import { memeDefinitionRoutes } from '../routes/meme-definitions';
import { memeOccurrenceRoutes } from '../routes/meme-occurrences';
import { metricsRoutes } from '../routes/metrics';
import { prisma } from '../lib/db';
import { clearDatabase, createTestMeme, createTestOccurrence } from './setup';

const buildApp = () => {
  const app = Fastify();
  app.register(memeDefinitionRoutes, { prefix: '/api/memes' });
  app.register(memeOccurrenceRoutes, { prefix: '/api/occurrences' });
  app.register(metricsRoutes, { prefix: '/api/metrics' });
  return app;
};

describe('Meme Definitions API', () => {
  beforeEach(async () => {
    await clearDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should create a new meme definition', async () => {
    const app = buildApp();

    const response = await app.inject({
      method: 'POST',
      url: '/api/memes',
      payload: {
        key: 'test-key',
        phrase: 'Test Phrase',
        descriptionMarkdown: 'Test description',
      },
    });

    expect(response.statusCode).toBe(201);
    const body = JSON.parse(response.body);
    expect(body.key).toBe('test-key');
    expect(body.phrase).toBe('Test Phrase');
  });

  it('should get all meme definitions', async () => {
    const app = buildApp();
    await createTestMeme();

    const response = await app.inject({
      method: 'GET',
      url: '/api/memes',
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBeGreaterThan(0);
  });

  it('should get a meme by key', async () => {
    const app = buildApp();
    const meme = await createTestMeme();

    const response = await app.inject({
      method: 'GET',
      url: `/api/memes/key/${meme.key}`,
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.key).toBe(meme.key);
  });

  it('should update a meme definition', async () => {
    const app = buildApp();
    const meme = await createTestMeme();

    const response = await app.inject({
      method: 'PATCH',
      url: `/api/memes/${meme.id}`,
      payload: {
        phrase: 'Updated Phrase',
      },
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.phrase).toBe('Updated Phrase');
  });

  it('should delete a meme definition', async () => {
    const app = buildApp();
    const meme = await createTestMeme();

    const response = await app.inject({
      method: 'DELETE',
      url: `/api/memes/${meme.id}`,
    });

    expect(response.statusCode).toBe(204);
  });
});

describe('Meme Occurrences API', () => {
  beforeEach(async () => {
    await clearDatabase();
  });

  it('should log a new occurrence', async () => {
    const app = buildApp();
    const meme = await createTestMeme();

    const response = await app.inject({
      method: 'POST',
      url: '/api/occurrences',
      payload: {
        memeId: meme.id,
        sourceType: 'chat',
        variantText: 'Test variant text',
        communityId: 'test-community',
      },
    });

    expect(response.statusCode).toBe(201);
    const body = JSON.parse(response.body);
    expect(body.variantText).toBe('Test variant text');
    expect(body.meme.key).toBe(meme.key);
  });

  it('should log occurrence using meme key', async () => {
    const app = buildApp();
    const meme = await createTestMeme();

    const response = await app.inject({
      method: 'POST',
      url: '/api/occurrences',
      payload: {
        memeKey: meme.key,
        sourceType: 'post',
        variantText: 'Another variant',
      },
    });

    expect(response.statusCode).toBe(201);
    const body = JSON.parse(response.body);
    expect(body.meme.key).toBe(meme.key);
  });

  it('should get occurrences with filtering', async () => {
    const app = buildApp();
    const meme = await createTestMeme();
    await createTestOccurrence(meme.id);
    await createTestOccurrence(meme.id, { sourceType: 'post' });

    const response = await app.inject({
      method: 'GET',
      url: `/api/occurrences?memeId=${meme.id}&sourceType=chat`,
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.data.length).toBeGreaterThan(0);
    expect(body.pagination).toBeDefined();
  });

  it('should bulk log occurrences', async () => {
    const app = buildApp();
    const meme = await createTestMeme();

    const response = await app.inject({
      method: 'POST',
      url: '/api/occurrences/bulk',
      payload: {
        occurrences: [
          {
            memeKey: meme.key,
            sourceType: 'chat',
            variantText: 'Variant 1',
          },
          {
            memeKey: meme.key,
            sourceType: 'post',
            variantText: 'Variant 2',
          },
        ],
      },
    });

    expect(response.statusCode).toBe(201);
    const body = JSON.parse(response.body);
    expect(body.created).toBe(2);
  });
});

describe('Metrics API', () => {
  beforeEach(async () => {
    await clearDatabase();
  });

  it('should get real-time metrics for a meme', async () => {
    const app = buildApp();
    const meme = await createTestMeme();
    await createTestOccurrence(meme.id);
    await createTestOccurrence(meme.id, { variantText: 'Different variant' });

    const response = await app.inject({
      method: 'GET',
      url: `/api/metrics/realtime/${meme.id}`,
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.totalOccurrences).toBe(2);
    expect(body.diversityScore).toBeGreaterThan(0);
  });

  it('should get metric snapshots', async () => {
    const app = buildApp();
    const meme = await createTestMeme();

    // Create a snapshot
    await prisma.memeMetricSnapshot.create({
      data: {
        memeId: meme.id,
        totalOccurrences: 10,
        activeMembersCount: 5,
        diversityScore: 0.5,
      },
    });

    const response = await app.inject({
      method: 'GET',
      url: `/api/metrics/snapshots?memeId=${meme.id}`,
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.length).toBeGreaterThan(0);
  });

  it('should get latest metrics', async () => {
    const app = buildApp();
    const meme = await createTestMeme();

    await prisma.memeMetricSnapshot.create({
      data: {
        memeId: meme.id,
        totalOccurrences: 20,
        activeMembersCount: 10,
        diversityScore: 0.6,
      },
    });

    const response = await app.inject({
      method: 'GET',
      url: `/api/metrics/latest/${meme.id}`,
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.totalOccurrences).toBe(20);
  });
});
