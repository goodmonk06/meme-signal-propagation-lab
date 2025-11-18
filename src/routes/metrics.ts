import { FastifyInstance } from 'fastify';
import { prisma } from '../lib/db';
import { metricsQuerySchema } from '../schemas/meme.schema';

export async function metricsRoutes(fastify: FastifyInstance) {
  // Get metric snapshots for a meme
  fastify.get('/snapshots', async (request, reply) => {
    const query = metricsQuerySchema.parse(request.query);

    const where: any = {
      memeId: query.memeId,
    };

    if (query.startDate || query.endDate) {
      where.takenAt = {};
      if (query.startDate) {
        where.takenAt.gte = new Date(query.startDate);
      }
      if (query.endDate) {
        where.takenAt.lte = new Date(query.endDate);
      }
    }

    const snapshots = await prisma.memeMetricSnapshot.findMany({
      where,
      orderBy: { takenAt: 'asc' },
      take: query.limit,
    });

    reply.send(snapshots);
  });

  // Get latest metrics for a meme
  fastify.get('/latest/:memeId', async (request, reply) => {
    const { memeId } = request.params as { memeId: string };

    const latestSnapshot = await prisma.memeMetricSnapshot.findFirst({
      where: { memeId },
      orderBy: { takenAt: 'desc' },
    });

    if (!latestSnapshot) {
      reply.code(404).send({ error: 'No metrics found for this meme' });
      return;
    }

    reply.send(latestSnapshot);
  });

  // Get real-time stats for a meme
  fastify.get('/realtime/:memeId', async (request, reply) => {
    const { memeId } = request.params as { memeId: string };

    const meme = await prisma.memeDefinition.findUnique({
      where: { id: memeId },
    });

    if (!meme) {
      reply.code(404).send({ error: 'Meme not found' });
      return;
    }

    // Calculate real-time metrics
    const totalOccurrences = await prisma.memeOccurrence.count({
      where: { memeId },
    });

    // Count distinct communities
    const communityStats = await prisma.memeOccurrence.groupBy({
      by: ['communityId'],
      where: {
        memeId,
        communityId: { not: null },
      },
      _count: true,
    });

    // Get recent occurrences for diversity calculation
    const recentOccurrences = await prisma.memeOccurrence.findMany({
      where: { memeId },
      select: { variantText: true },
      orderBy: { ts: 'desc' },
      take: 100,
    });

    // Calculate diversity (unique variants / total occurrences)
    const uniqueVariants = new Set(recentOccurrences.map((o) => o.variantText.toLowerCase()));
    const diversityScore =
      recentOccurrences.length > 0 ? uniqueVariants.size / recentOccurrences.length : 0;

    // Source type breakdown
    const sourceTypeBreakdown = await prisma.memeOccurrence.groupBy({
      by: ['sourceType'],
      where: { memeId },
      _count: true,
    });

    reply.send({
      memeId,
      totalOccurrences,
      activeCommunities: communityStats.length,
      diversityScore,
      sourceTypeBreakdown: sourceTypeBreakdown.map((s) => ({
        sourceType: s.sourceType,
        count: s._count,
      })),
      sampleSize: recentOccurrences.length,
    });
  });

  // Get trending memes
  fastify.get('/trending', async (request, reply) => {
    const { hours = 24, limit = 10 } = request.query as {
      hours?: number;
      limit?: number;
    };

    const since = new Date(Date.now() - hours * 60 * 60 * 1000);

    // Get occurrence counts per meme in the time window
    const trending = await prisma.memeOccurrence.groupBy({
      by: ['memeId'],
      where: {
        ts: { gte: since },
      },
      _count: true,
      orderBy: {
        _count: {
          memeId: 'desc',
        },
      },
      take: limit,
    });

    // Enrich with meme details
    const memeIds = trending.map((t) => t.memeId);
    const memes = await prisma.memeDefinition.findMany({
      where: { id: { in: memeIds } },
    });

    const memeMap = new Map(memes.map((m) => [m.id, m]));

    const result = trending.map((t) => ({
      meme: memeMap.get(t.memeId),
      occurrencesInWindow: t._count,
    }));

    reply.send({
      timeWindow: { hours, since },
      trending: result,
    });
  });
}
