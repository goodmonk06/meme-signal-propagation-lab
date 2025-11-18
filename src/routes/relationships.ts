import { FastifyInstance } from 'fastify';
import { prisma } from '../lib/db';
import { logger } from '../lib/logger';
import { events } from '../lib/events';
import {
  createRelationshipSchema,
  relationshipQuerySchema,
} from '../schemas/relationship.schema';

export async function relationshipRoutes(fastify: FastifyInstance) {
  // Create relationship
  fastify.post('/', async (request, reply) => {
    const data = createRelationshipSchema.parse(request.body);

    // Verify both memes exist
    const [parent, child] = await Promise.all([
      prisma.memeDefinition.findUnique({ where: { id: data.parentId } }),
      prisma.memeDefinition.findUnique({ where: { id: data.childId } }),
    ]);

    if (!parent || !child) {
      reply.code(404).send({ error: 'Parent or child meme not found' });
      return;
    }

    const relationship = await prisma.memeRelationship.create({
      data,
      include: {
        parent: true,
        child: true,
      },
    });

    logger.info('Relationship created', {
      parentId: data.parentId,
      childId: data.childId,
      type: data.type,
    });

    await events.relationshipCreated(relationship);

    reply.code(201).send(relationship);
  });

  // List relationships
  fastify.get('/', async (request, reply) => {
    const query = relationshipQuerySchema.parse(request.query);

    const where: any = {};
    if (query.parentId) where.parentId = query.parentId;
    if (query.childId) where.childId = query.childId;
    if (query.type) where.type = query.type;

    const relationships = await prisma.memeRelationship.findMany({
      where,
      take: query.limit,
      include: {
        parent: true,
        child: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    reply.send(relationships);
  });

  // Get relationship by ID
  fastify.get('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };

    const relationship = await prisma.memeRelationship.findUnique({
      where: { id },
      include: {
        parent: true,
        child: true,
      },
    });

    if (!relationship) {
      reply.code(404).send({ error: 'Relationship not found' });
      return;
    }

    reply.send(relationship);
  });

  // Delete relationship
  fastify.delete('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };

    try {
      await prisma.memeRelationship.delete({
        where: { id },
      });

      logger.info('Relationship deleted', { relationshipId: id });
      reply.code(204).send();
    } catch (error) {
      reply.code(404).send({ error: 'Relationship not found' });
    }
  });

  // Get evolution tree for a meme
  fastify.get('/tree/:memeId', async (request, reply) => {
    const { memeId } = request.params as { memeId: string };

    // Get all ancestors and descendants
    const [ancestors, descendants] = await Promise.all([
      prisma.memeRelationship.findMany({
        where: { childId: memeId },
        include: { parent: true },
      }),
      prisma.memeRelationship.findMany({
        where: { parentId: memeId },
        include: { child: true },
      }),
    ]);

    const meme = await prisma.memeDefinition.findUnique({
      where: { id: memeId },
    });

    if (!meme) {
      reply.code(404).send({ error: 'Meme not found' });
      return;
    }

    reply.send({
      meme,
      ancestors,
      descendants,
    });
  });
}
