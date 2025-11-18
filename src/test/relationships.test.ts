import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import Fastify from 'fastify';
import { relationshipRoutes } from '../routes/relationships';
import { prisma } from '../lib/db';
import { clearDatabase } from './setup';

const buildApp = () => {
  const app = Fastify();
  app.register(relationshipRoutes, { prefix: '/api/relationships' });
  return app;
};

describe('Relationships API', () => {
  beforeEach(async () => {
    await clearDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should create a meme relationship', async () => {
    const app = buildApp();

    const parent = await prisma.memeDefinition.create({
      data: {
        key: 'parent-meme',
        phrase: 'Parent Meme',
      },
    });

    const child = await prisma.memeDefinition.create({
      data: {
        key: 'child-meme',
        phrase: 'Child Meme',
      },
    });

    const response = await app.inject({
      method: 'POST',
      url: '/api/relationships',
      payload: {
        parentId: parent.id,
        childId: child.id,
        type: 'EVOLVED_FROM',
        description: 'Child evolved from parent',
        strength: 0.8,
      },
    });

    expect(response.statusCode).toBe(201);
    const body = JSON.parse(response.body);
    expect(body.type).toBe('EVOLVED_FROM');
    expect(body.strength).toBe(0.8);
  });

  it('should get evolution tree', async () => {
    const app = buildApp();

    const parent = await prisma.memeDefinition.create({
      data: {
        key: 'parent',
        phrase: 'Parent',
      },
    });

    const child = await prisma.memeDefinition.create({
      data: {
        key: 'child',
        phrase: 'Child',
      },
    });

    await prisma.memeRelationship.create({
      data: {
        parentId: parent.id,
        childId: child.id,
        type: 'EVOLVED_FROM',
      },
    });

    const response = await app.inject({
      method: 'GET',
      url: `/api/relationships/tree/${child.id}`,
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.ancestors.length).toBe(1);
    expect(body.meme.id).toBe(child.id);
  });
});
