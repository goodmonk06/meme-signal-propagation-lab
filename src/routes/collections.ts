import { FastifyInstance } from 'fastify';
import { prisma } from '../lib/db';
import { logger } from '../lib/logger';
import { events } from '../lib/events';
import {
  createCollectionSchema,
  updateCollectionSchema,
  addMemeToCollectionSchema,
  collectionQuerySchema,
} from '../schemas/collection.schema';

export async function collectionRoutes(fastify: FastifyInstance) {
  // Create collection
  fastify.post('/', async (request, reply) => {
    const data = createCollectionSchema.parse(request.body);

    const collection = await prisma.memeCollection.create({
      data,
    });

    logger.info('Collection created', { collectionId: collection.id, slug: collection.slug });
    await events.collectionCreated(collection);

    reply.code(201).send(collection);
  });

  // List collections
  fastify.get('/', async (request, reply) => {
    const query = collectionQuerySchema.parse(request.query);

    const where: any = {};
    if (query.creatorId) where.creatorId = query.creatorId;
    if (query.visibility) where.visibility = query.visibility;

    const [collections, total] = await Promise.all([
      prisma.memeCollection.findMany({
        where,
        take: query.limit,
        skip: query.offset,
        include: {
          creator: {
            select: {
              id: true,
              username: true,
              displayName: true,
            },
          },
          _count: {
            select: {
              memes: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.memeCollection.count({ where }),
    ]);

    reply.send({
      data: collections,
      pagination: {
        total,
        limit: query.limit,
        offset: query.offset,
        hasMore: query.offset + query.limit < total,
      },
    });
  });

  // Get collection by ID
  fastify.get('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };

    const collection = await prisma.memeCollection.findUnique({
      where: { id },
      include: {
        creator: {
          select: {
            id: true,
            username: true,
            displayName: true,
          },
        },
        memes: {
          include: {
            meme: {
              include: {
                _count: {
                  select: {
                    occurrences: true,
                  },
                },
              },
            },
          },
          orderBy: { order: 'asc' },
        },
      },
    });

    if (!collection) {
      reply.code(404).send({ error: 'Collection not found' });
      return;
    }

    reply.send(collection);
  });

  // Get collection by slug
  fastify.get('/slug/:slug', async (request, reply) => {
    const { slug } = request.params as { slug: string };

    const collection = await prisma.memeCollection.findUnique({
      where: { slug },
      include: {
        creator: true,
        memes: {
          include: {
            meme: true,
          },
          orderBy: { order: 'asc' },
        },
      },
    });

    if (!collection) {
      reply.code(404).send({ error: 'Collection not found' });
      return;
    }

    reply.send(collection);
  });

  // Update collection
  fastify.patch('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const data = updateCollectionSchema.parse(request.body);

    try {
      const collection = await prisma.memeCollection.update({
        where: { id },
        data,
      });

      logger.info('Collection updated', { collectionId: id });
      await events.collectionUpdated(collection);

      reply.send(collection);
    } catch (error) {
      reply.code(404).send({ error: 'Collection not found' });
    }
  });

  // Delete collection
  fastify.delete('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };

    try {
      await prisma.memeCollection.delete({
        where: { id },
      });

      logger.info('Collection deleted', { collectionId: id });
      reply.code(204).send();
    } catch (error) {
      reply.code(404).send({ error: 'Collection not found' });
    }
  });

  // Add meme to collection
  fastify.post('/:id/memes', async (request, reply) => {
    const { id } = request.params as { id: string };
    const data = addMemeToCollectionSchema.parse(request.body);

    // Verify collection exists
    const collection = await prisma.memeCollection.findUnique({
      where: { id },
    });

    if (!collection) {
      reply.code(404).send({ error: 'Collection not found' });
      return;
    }

    // Add meme to collection
    const collectionMeme = await prisma.collectionMeme.create({
      data: {
        collectionId: id,
        memeId: data.memeId,
        order: data.order,
        notes: data.notes,
      },
      include: {
        meme: true,
      },
    });

    logger.info('Meme added to collection', {
      collectionId: id,
      memeId: data.memeId,
    });

    reply.code(201).send(collectionMeme);
  });

  // Remove meme from collection
  fastify.delete('/:id/memes/:memeId', async (request, reply) => {
    const { id, memeId } = request.params as { id: string; memeId: string };

    try {
      await prisma.collectionMeme.deleteMany({
        where: {
          collectionId: id,
          memeId,
        },
      });

      logger.info('Meme removed from collection', { collectionId: id, memeId });
      reply.code(204).send();
    } catch (error) {
      reply.code(404).send({ error: 'Collection or meme not found' });
    }
  });
}
