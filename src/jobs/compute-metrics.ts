import { prisma, connectDB, disconnectDB } from '../lib/db';

interface MemeStats {
  totalOccurrences: number;
  activeMembersCount: number;
  diversityScore: number;
  metaJson: {
    uniqueVariants: number;
    communitiesActive: number;
    sourceTypeBreakdown: Record<string, number>;
    growthRate?: number;
  };
}

async function computeMemeStats(memeId: string): Promise<MemeStats> {
  // Get all occurrences for this meme
  const occurrences = await prisma.memeOccurrence.findMany({
    where: { memeId },
    select: {
      variantText: true,
      communityId: true,
      sourceType: true,
      metaJson: true,
    },
  });

  const totalOccurrences = occurrences.length;

  // Extract unique members from metaJson (assuming authorId or userId is stored)
  const uniqueMembers = new Set<string>();
  occurrences.forEach((occ) => {
    const meta = occ.metaJson as any;
    if (meta?.authorId) uniqueMembers.add(meta.authorId);
    if (meta?.userId) uniqueMembers.add(meta.userId);
  });
  const activeMembersCount = uniqueMembers.size || 1; // Default to 1 if no member tracking

  // Calculate diversity: unique variants / total occurrences
  const uniqueVariants = new Set(occurrences.map((o) => o.variantText.toLowerCase()));
  const diversityScore = totalOccurrences > 0 ? uniqueVariants.size / totalOccurrences : 0;

  // Count active communities
  const uniqueCommunities = new Set(
    occurrences.filter((o) => o.communityId).map((o) => o.communityId!)
  );

  // Source type breakdown
  const sourceTypeBreakdown: Record<string, number> = {};
  occurrences.forEach((occ) => {
    sourceTypeBreakdown[occ.sourceType] = (sourceTypeBreakdown[occ.sourceType] || 0) + 1;
  });

  // Calculate growth rate (compare to last snapshot)
  let growthRate: number | undefined;
  const lastSnapshot = await prisma.memeMetricSnapshot.findFirst({
    where: { memeId },
    orderBy: { takenAt: 'desc' },
  });

  if (lastSnapshot) {
    const previousTotal = lastSnapshot.totalOccurrences;
    growthRate = previousTotal > 0 ? (totalOccurrences - previousTotal) / previousTotal : 0;
  }

  return {
    totalOccurrences,
    activeMembersCount,
    diversityScore,
    metaJson: {
      uniqueVariants: uniqueVariants.size,
      communitiesActive: uniqueCommunities.size,
      sourceTypeBreakdown,
      growthRate,
    },
  };
}

async function computeMetricsForAllMemes() {
  console.log('🔄 Starting metrics computation...');

  const memes = await prisma.memeDefinition.findMany({
    select: { id: true, key: true, phrase: true },
  });

  console.log(`📊 Computing metrics for ${memes.length} memes...`);

  let processed = 0;
  let failed = 0;

  for (const meme of memes) {
    try {
      const stats = await computeMemeStats(meme.id);

      await prisma.memeMetricSnapshot.create({
        data: {
          memeId: meme.id,
          takenAt: new Date(),
          totalOccurrences: stats.totalOccurrences,
          activeMembersCount: stats.activeMembersCount,
          diversityScore: stats.diversityScore,
          metaJson: stats.metaJson,
        },
      });

      processed++;
      console.log(
        `  ✅ [${processed}/${memes.length}] ${meme.key}: ${stats.totalOccurrences} occurrences, diversity ${stats.diversityScore.toFixed(3)}`
      );
    } catch (error) {
      failed++;
      console.error(`  ❌ Failed to compute metrics for meme ${meme.key}:`, error);
    }
  }

  console.log(`\n✨ Metrics computation complete!`);
  console.log(`   Processed: ${processed}`);
  console.log(`   Failed: ${failed}`);

  return { processed, failed };
}

// Main execution
async function main() {
  try {
    await connectDB();
    await computeMetricsForAllMemes();
  } catch (error) {
    console.error('❌ Metrics computation failed:', error);
    process.exit(1);
  } finally {
    await disconnectDB();
  }
}

// Run if executed directly
if (require.main === module) {
  main();
}

export { computeMetricsForAllMemes, computeMemeStats };
