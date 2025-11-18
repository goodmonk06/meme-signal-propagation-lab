import { FastifyInstance } from 'fastify';
import { prisma } from '../lib/db';
import {
  createMemeOccurrenceSchema,
  memeOccurrenceQuerySchema,
} from '../schemas/meme.schema';

export async function memeOccurrenceRoutes(fastify: FastifyInstance) {
  // Log a new meme occurrence
  fastify.post('/', async (request, reply) => {
    const data = createMemeOccurrenceSchema.parse(request.body);

    // Resolve meme ID from key if needed
    let memeId = data.memeId;
    if (!memeId && data.memeKey) {
      const meme = await prisma.memeDefinition.findUnique({
        where: { key: data.memeKey },
        select: { id: true },
      });

      if (!meme) {
        reply.code(404).send({ error: 'Meme definition not found with key: ' + data.memeKey });
        return;
      }

      memeId = meme.id;
    }

    const occurrence = await prisma.memeOccurrence.create({
      data: {
        memeId: memeId!,
        communityId: data.communityId,
        sourceType: data.sourceType,
        sourceRef: data.sourceRef,
        variantText: data.variantText,
        metaJson: data.metaJson,
        ts: data.ts ? new Date(data.ts) : new Date(),
      },
      include: {
        meme: {
          select: {
            key: true,
            phrase: true,
          },
        },
      },
    });

    reply.code(201).send(occurrence);
  });

  // Get occurrences with filtering
  fastify.get('/', async (request, reply) => {
    const query = memeOccurrenceQuerySchema.parse(request.query);

    const where: any = {};

    if (query.memeId) {
      where.memeId = query.memeId;
    }

    if (query.communityId) {
      where.communityId = query.communityId;
    }

    if (query.sourceType) {
      where.sourceType = query.sourceType;
    }

    if (query.startDate || query.endDate) {
      where.ts = {};
      if (query.startDate) {
        where.ts.gte = new Date(query.startDate);
      }
      if (query.endDate) {
        where.ts.lte = new Date(query.endDate);
      }
    }

    const [occurrences, total] = await Promise.all([
      prisma.memeOccurrence.findMany({
        where,
        orderBy: { ts: 'desc' },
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
      }),
      prisma.memeOccurrence.count({ where }),
    ]);

    reply.send({
      data: occurrences,
      pagination: {
        total,
        limit: query.limit,
        offset: query.offset,
        hasMore: query.offset + query.limit < total,
      },
    });
  });

  // Get a specific occurrence
  fastify.get('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };

    const occurrence = await prisma.memeOccurrence.findUnique({
      where: { id },
      include: {
        meme: true,
      },
    });

    if (!occurrence) {
      reply.code(404).send({ error: 'Occurrence not found' });
      return;
    }

    reply.send(occurrence);
  });

  // Bulk log occurrences
  fastify.post('/bulk', async (request, reply) => {
    const { occurrences } = request.body as {
      occurrences: Array<{
        memeId?: string;
        memeKey?: string;
        communityId?: string;
        sourceType: string;
        sourceRef?: string;
        variantText: string;
        metaJson?: any;
        ts?: string;
      }>;
    };

    if (!Array.isArray(occurrences) || occurrences.length === 0) {
      reply.code(400).send({ error: 'occurrences must be a non-empty array' });
      return;
    }

    // Validate all occurrences
    const validated = occurrences.map((occ) => createMemeOccurrenceSchema.parse(occ));

    // Resolve meme keys to IDs
    const memeKeys = validated
      .filter((occ) => occ.memeKey && !occ.memeId)
      .map((occ) => occ.memeKey!);

    const memeKeyToId: Record<string, string> = {};
    if (memeKeys.length > 0) {
      const memes = await prisma.memeDefinition.findMany({
        where: { key: { in: memeKeys } },
        select: { id: true, key: true },
      });

      memes.forEach((meme) => {
        memeKeyToId[meme.key] = meme.id;
      });
    }

    // Create all occurrences
    const data = validated.map((occ) => {
      const memeId = occ.memeId || (occ.memeKey ? memeKeyToId[occ.memeKey] : undefined);

      if (!memeId) {
        throw new Error('Invalid memeId or memeKey: ' + (occ.memeKey || 'undefined'));
      }

      return {
        memeId,
        communityId: occ.communityId,
        sourceType: occ.sourceType,
        sourceRef: occ.sourceRef,
        variantText: occ.variantText,
        metaJson: occ.metaJson,
        ts: occ.ts ? new Date(occ.ts) : new Date(),
      };
    });

    const result = await prisma.memeOccurrence.createMany({
      data,
    });

    reply.code(201).send({ created: result.count });
  });
}
