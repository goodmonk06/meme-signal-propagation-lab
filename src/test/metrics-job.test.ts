import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import { computeMemeStats } from '../jobs/compute-metrics';
import { prisma } from '../lib/db';
import { clearDatabase, createTestMeme, createTestOccurrence } from './setup';

describe('Metrics Computation', () => {
  beforeEach(async () => {
    await clearDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should compute accurate stats for a meme', async () => {
    const meme = await createTestMeme();

    // Create diverse occurrences
    await createTestOccurrence(meme.id, {
      variantText: 'Variant 1',
      metaJson: { authorId: 'user1' },
    });
    await createTestOccurrence(meme.id, {
      variantText: 'Variant 2',
      metaJson: { authorId: 'user2' },
    });
    await createTestOccurrence(meme.id, {
      variantText: 'Variant 1',
      metaJson: { authorId: 'user3' },
    });

    const stats = await computeMemeStats(meme.id);

    expect(stats.totalOccurrences).toBe(3);
    expect(stats.activeMembersCount).toBe(3);
    expect(stats.diversityScore).toBeCloseTo(2 / 3, 2); // 2 unique variants / 3 total
  });

  it('should handle meme with no occurrences', async () => {
    const meme = await createTestMeme();

    const stats = await computeMemeStats(meme.id);

    expect(stats.totalOccurrences).toBe(0);
    expect(stats.diversityScore).toBe(0);
  });

  it('should count unique communities', async () => {
    const meme = await createTestMeme();

    await createTestOccurrence(meme.id, { communityId: 'community1' });
    await createTestOccurrence(meme.id, { communityId: 'community2' });
    await createTestOccurrence(meme.id, { communityId: 'community1' });

    const stats = await computeMemeStats(meme.id);

    expect(stats.metaJson.communitiesActive).toBe(2);
  });
});
