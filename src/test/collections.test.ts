import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import Fastify from 'fastify';
import { collectionRoutes } from '../routes/collections';
import { prisma } from '../lib/db';
import { clearDatabase, createTestMeme } from './setup';

const buildApp = () => {
  const app = Fastify();
  app.register(collectionRoutes, { prefix: '/api/collections' });
  return app;
};

describe('Collections API', () => {
  beforeEach(async () => {
    await clearDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should create a collection', async () => {
    const app = buildApp();

    const response = await app.inject({
      method: 'POST',
      url: '/api/collections',
      payload: {
        name: 'Test Collection',
        slug: 'test-collection',
        description: 'A test collection',
        visibility: 'PUBLIC',
      },
    });

    expect(response.statusCode).toBe(201);
    const body = JSON.parse(response.body);
    expect(body.name).toBe('Test Collection');
    expect(body.slug).toBe('test-collection');
  });

  it('should list all collections', async () => {
    const app = buildApp();

    await prisma.memeCollection.create({
      data: {
        name: 'Collection 1',
        slug: 'collection-1',
        visibility: 'PUBLIC',
      },
    });

    const response = await app.inject({
      method: 'GET',
      url: '/api/collections',
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.data.length).toBeGreaterThan(0);
  });

  it('should add meme to collection', async () => {
    const app = buildApp();

    const meme = await createTestMeme();
    const collection = await prisma.memeCollection.create({
      data: {
        name: 'Test Collection',
        slug: 'test-collection',
        visibility: 'PUBLIC',
      },
    });

    const response = await app.inject({
      method: 'POST',
      url: `/api/collections/${collection.id}/memes`,
      payload: {
        memeId: meme.id,
        order: 0,
      },
    });

    expect(response.statusCode).toBe(201);
    const body = JSON.parse(response.body);
    expect(body.memeId).toBe(meme.id);
  });

  it('should get collection with memes', async () => {
    const app = buildApp();

    const meme = await createTestMeme();
    const collection = await prisma.memeCollection.create({
      data: {
        name: 'Test Collection',
        slug: 'test-collection',
        visibility: 'PUBLIC',
        memes: {
          create: {
            memeId: meme.id,
            order: 0,
          },
        },
      },
    });

    const response = await app.inject({
      method: 'GET',
      url: `/api/collections/${collection.id}`,
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.memes.length).toBe(1);
  });
});
