import { FastifyInstance } from 'fastify';
import { prisma } from '../lib/db';
import { logger } from '../lib/logger';
import {
  createUserProfileSchema,
  updateUserProfileSchema,
  userActivityQuerySchema,
} from '../schemas/user.schema';

export async function userRoutes(fastify: FastifyInstance) {
  // Create user profile
  fastify.post('/', async (request, reply) => {
    const data = createUserProfileSchema.parse(request.body);

    const user = await prisma.userProfile.create({
      data,
    });

    logger.info('User profile created', { userId: user.id });

    reply.code(201).send(user);
  });

  // List users
  fastify.get('/', async (request, reply) => {
    const { limit = 50, offset = 0 } = request.query as any;

    const [users, total] = await Promise.all([
      prisma.userProfile.findMany({
        take: parseInt(limit),
        skip: parseInt(offset),
        include: {
          _count: {
            select: {
              occurrences: true,
              collections: true,
            },
          },
        },
        orderBy: { influenceScore: 'desc' },
      }),
      prisma.userProfile.count(),
    ]);

    reply.send({
      data: users,
      pagination: {
        total,
        limit: parseInt(limit),
        offset: parseInt(offset),
      },
    });
  });

  // Get user by ID
  fastify.get('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };

    const user = await prisma.userProfile.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            occurrences: true,
            collections: true,
          },
        },
      },
    });

    if (!user) {
      reply.code(404).send({ error: 'User not found' });
      return;
    }

    reply.send(user);
  });

  // Get user by external ID
  fastify.get('/external/:externalId', async (request, reply) => {
    const { externalId } = request.params as { externalId: string };

    const user = await prisma.userProfile.findUnique({
      where: { externalId },
      include: {
        _count: {
          select: {
            occurrences: true,
            collections: true,
          },
        },
      },
    });

    if (!user) {
      reply.code(404).send({ error: 'User not found' });
      return;
    }

    reply.send(user);
  });

  // Update user profile
  fastify.patch('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const data = updateUserProfileSchema.parse(request.body);

    try {
      const user = await prisma.userProfile.update({
        where: { id },
        data,
      });

      logger.info('User profile updated', { userId: id });

      reply.send(user);
    } catch (error) {
      reply.code(404).send({ error: 'User not found' });
    }
  });

  // Get user activity
  fastify.get('/:id/activity', async (request, reply) => {
    const { id } = request.params as { id: string };
    const query = userActivityQuerySchema.parse({ ...request.query, userId: id });

    const where: any = { userId: id };

    if (query.startDate || query.endDate) {
      where.ts = {};
      if (query.startDate) where.ts.gte = new Date(query.startDate);
      if (query.endDate) where.ts.lte = new Date(query.endDate);
    }

    const [occurrences, total] = await Promise.all([
      prisma.memeOccurrence.findMany({
        where,
        take: query.limit,
        skip: query.offset,
        include: {
          meme: {
            select: {
              key: true,
              phrase: true,
            },
          },
        },
        orderBy: { ts: 'desc' },
      }),
      prisma.memeOccurrence.count({ where }),
    ]);

    // Calculate stats
    const uniqueMemes = new Set(occurrences.map((o) => o.memeId)).size;

    reply.send({
      data: occurrences,
      stats: {
        totalOccurrences: total,
        uniqueMemes,
      },
      pagination: {
        total,
        limit: query.limit,
        offset: query.offset,
      },
    });
  });

  // Get user's favorite memes
  fastify.get('/:id/favorites', async (request, reply) => {
    const { id } = request.params as { id: string };

    const favorites = await prisma.memeOccurrence.groupBy({
      by: ['memeId'],
      where: { userId: id },
      _count: true,
      orderBy: {
        _count: {
          memeId: 'desc',
        },
      },
      take: 10,
    });

    // Get meme details
    const memeIds = favorites.map((f) => f.memeId);
    const memes = await prisma.memeDefinition.findMany({
      where: { id: { in: memeIds } },
    });

    const memeMap = new Map(memes.map((m) => [m.id, m]));

    const result = favorites.map((f) => ({
      meme: memeMap.get(f.memeId),
      usageCount: f._count,
    }));

    reply.send(result);
  });
}
