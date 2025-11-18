import { FastifyInstance } from 'fastify';
import { prisma } from '../lib/db';
import { logger } from '../lib/logger';
import { events } from '../lib/events';
import {
  createTagSchema,
  updateTagSchema,
  assignTagSchema,
} from '../schemas/tag.schema';

export async function tagRoutes(fastify: FastifyInstance) {
  // Create tag
  fastify.post('/', async (request, reply) => {
    const data = createTagSchema.parse(request.body);

    const tag = await prisma.memeTag.create({
      data,
    });

    logger.info('Tag created', { tagId: tag.id, slug: tag.slug });

    reply.code(201).send(tag);
  });

  // List all tags
  fastify.get('/', async (_request, reply) => {
    const tags = await prisma.memeTag.findMany({
      include: {
        _count: {
          select: {
            assignments: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });

    reply.send(tags);
  });

  // Get tag by ID
  fastify.get('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };

    const tag = await prisma.memeTag.findUnique({
      where: { id },
      include: {
        assignments: {
          include: {
            meme: true,
          },
        },
        _count: {
          select: {
            assignments: true,
          },
        },
      },
    });

    if (!tag) {
      reply.code(404).send({ error: 'Tag not found' });
      return;
    }

    reply.send(tag);
  });

  // Get tag by slug
  fastify.get('/slug/:slug', async (request, reply) => {
    const { slug } = request.params as { slug: string };

    const tag = await prisma.memeTag.findUnique({
      where: { slug },
      include: {
        assignments: {
          include: {
            meme: true,
          },
        },
      },
    });

    if (!tag) {
      reply.code(404).send({ error: 'Tag not found' });
      return;
    }

    reply.send(tag);
  });

  // Update tag
  fastify.patch('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const data = updateTagSchema.parse(request.body);

    try {
      const tag = await prisma.memeTag.update({
        where: { id },
        data,
      });

      logger.info('Tag updated', { tagId: id });

      reply.send(tag);
    } catch (error) {
      reply.code(404).send({ error: 'Tag not found' });
    }
  });

  // Delete tag
  fastify.delete('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };

    try {
      await prisma.memeTag.delete({
        where: { id },
      });

      logger.info('Tag deleted', { tagId: id });
      reply.code(204).send();
    } catch (error) {
      reply.code(404).send({ error: 'Tag not found' });
    }
  });

  // Assign tag to meme
  fastify.post('/assign', async (request, reply) => {
    const data = assignTagSchema.parse(request.body);

    const assignment = await prisma.tagAssignment.create({
      data,
      include: {
        tag: true,
        meme: true,
      },
    });

    logger.info('Tag assigned to meme', {
      tagId: data.tagId,
      memeId: data.memeId,
    });

    await events.tagAssigned(assignment);

    reply.code(201).send(assignment);
  });

  // Unassign tag from meme
  fastify.delete('/assign', async (request, reply) => {
    const data = assignTagSchema.parse(request.body);

    try {
      await prisma.tagAssignment.deleteMany({
        where: {
          memeId: data.memeId,
          tagId: data.tagId,
        },
      });

      logger.info('Tag unassigned from meme', {
        tagId: data.tagId,
        memeId: data.memeId,
      });

      reply.code(204).send();
    } catch (error) {
      reply.code(404).send({ error: 'Tag assignment not found' });
    }
  });
}
