import { FastifyInstance } from 'fastify';
import { prisma } from '../lib/db';
import {
  createMemeDefinitionSchema,
  updateMemeDefinitionSchema,
} from '../schemas/meme.schema';

export async function memeDefinitionRoutes(fastify: FastifyInstance) {
  // Create a new meme definition
  fastify.post('/', async (request, reply) => {
    const data = createMemeDefinitionSchema.parse(request.body);

    const meme = await prisma.memeDefinition.create({
      data: {
        key: data.key,
        phrase: data.phrase,
        descriptionMarkdown: data.descriptionMarkdown,
        metaJson: data.metaJson,
      },
    });

    reply.code(201).send(meme);
  });

  // Get all meme definitions
  fastify.get('/', async (_request, reply) => {
    const memes = await prisma.memeDefinition.findMany({
      orderBy: { seedTs: 'desc' },
      include: {
        _count: {
          select: {
            occurrences: true,
            metrics: true,
          },
        },
      },
    });

    reply.send(memes);
  });

  // Get a specific meme definition by ID
  fastify.get('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };

    const meme = await prisma.memeDefinition.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            occurrences: true,
            metrics: true,
          },
        },
      },
    });

    if (!meme) {
      reply.code(404).send({ error: 'Meme definition not found' });
      return;
    }

    reply.send(meme);
  });

  // Get a specific meme definition by key
  fastify.get('/key/:key', async (request, reply) => {
    const { key } = request.params as { key: string };

    const meme = await prisma.memeDefinition.findUnique({
      where: { key },
      include: {
        _count: {
          select: {
            occurrences: true,
            metrics: true,
          },
        },
      },
    });

    if (!meme) {
      reply.code(404).send({ error: 'Meme definition not found' });
      return;
    }

    reply.send(meme);
  });

  // Update a meme definition
  fastify.patch('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const data = updateMemeDefinitionSchema.parse(request.body);

    try {
      const meme = await prisma.memeDefinition.update({
        where: { id },
        data,
      });

      reply.send(meme);
    } catch (error) {
      reply.code(404).send({ error: 'Meme definition not found' });
    }
  });

  // Delete a meme definition
  fastify.delete('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };

    try {
      await prisma.memeDefinition.delete({
        where: { id },
      });

      reply.code(204).send();
    } catch (error) {
      reply.code(404).send({ error: 'Meme definition not found' });
    }
  });
}
