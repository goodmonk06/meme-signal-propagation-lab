#!/usr/bin/env node

import { connectDB, disconnectDB, prisma } from '../lib/db';
import { computeMetricsForAllMemes } from '../jobs/compute-metrics';
import { logger } from '../lib/logger';

const commands = {
  seed: async () => {
    console.log('Running seed script...');
    const { seed } = await import('../scripts/seed');
    await seed();
  },

  'compute-metrics': async () => {
    console.log('Computing metrics for all memes...');
    await computeMetricsForAllMemes();
  },

  'list-memes': async () => {
    const memes = await prisma.memeDefinition.findMany({
      include: {
        _count: {
          select: {
            occurrences: true,
            metrics: true,
          },
        },
      },
    });

    console.log('\n📊 Meme Definitions:');
    console.log('─'.repeat(80));

    memes.forEach((meme) => {
      console.log(`\n${meme.phrase} (${meme.key})`);
      console.log(`  Status: ${meme.status}`);
      console.log(`  Occurrences: ${meme._count.occurrences}`);
      console.log(`  Metric Snapshots: ${meme._count.metrics}`);
      console.log(`  Created: ${meme.createdAt.toLocaleDateString()}`);
    });

    console.log('\n');
  },

  'list-collections': async () => {
    const collections = await prisma.memeCollection.findMany({
      include: {
        _count: {
          select: {
            memes: true,
          },
        },
      },
    });

    console.log('\n📚 Collections:');
    console.log('─'.repeat(80));

    collections.forEach((col) => {
      console.log(`\n${col.name} (${col.slug})`);
      console.log(`  Memes: ${col._count.memes}`);
      console.log(`  Visibility: ${col.visibility}`);
      console.log(`  Created: ${col.createdAt.toLocaleDateString()}`);
    });

    console.log('\n');
  },

  'list-tags': async () => {
    const tags = await prisma.memeTag.findMany({
      include: {
        _count: {
          select: {
            assignments: true,
          },
        },
      },
    });

    console.log('\n🏷️  Tags:');
    console.log('─'.repeat(80));

    tags.forEach((tag) => {
      console.log(`\n${tag.name} (${tag.slug})`);
      console.log(`  Assigned to: ${tag._count.assignments} memes`);
      if (tag.color) console.log(`  Color: ${tag.color}`);
    });

    console.log('\n');
  },

  stats: async () => {
    const [
      memeCount,
      occurrenceCount,
      collectionCount,
      tagCount,
      userCount,
      relationshipCount,
    ] = await Promise.all([
      prisma.memeDefinition.count(),
      prisma.memeOccurrence.count(),
      prisma.memeCollection.count(),
      prisma.memeTag.count(),
      prisma.userProfile.count(),
      prisma.memeRelationship.count(),
    ]);

    console.log('\n📊 Database Statistics:');
    console.log('─'.repeat(80));
    console.log(`  Meme Definitions: ${memeCount}`);
    console.log(`  Occurrences: ${occurrenceCount}`);
    console.log(`  Collections: ${collectionCount}`);
    console.log(`  Tags: ${tagCount}`);
    console.log(`  Users: ${userCount}`);
    console.log(`  Relationships: ${relationshipCount}`);
    console.log('');
  },

  'trending': async () => {
    const hours = 24;
    const since = new Date(Date.now() - hours * 60 * 60 * 1000);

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
      take: 10,
    });

    const memeIds = trending.map((t) => t.memeId);
    const memes = await prisma.memeDefinition.findMany({
      where: { id: { in: memeIds } },
    });

    const memeMap = new Map(memes.map((m) => [m.id, m]));

    console.log(`\n🔥 Trending Memes (last ${hours} hours):`);
    console.log('─'.repeat(80));

    trending.forEach((t, i) => {
      const meme = memeMap.get(t.memeId);
      console.log(`${i + 1}. ${meme?.phrase} - ${t._count} occurrences`);
    });

    console.log('');
  },

  help: async () => {
    console.log('\n🧪 Meme Propagation Lab CLI');
    console.log('─'.repeat(80));
    console.log('\nAvailable commands:');
    console.log('  seed                 Run the database seed script');
    console.log('  compute-metrics      Compute metrics for all memes');
    console.log('  list-memes           List all meme definitions');
    console.log('  list-collections     List all collections');
    console.log('  list-tags            List all tags');
    console.log('  stats                Show database statistics');
    console.log('  trending             Show trending memes');
    console.log('  help                 Show this help message');
    console.log('\nUsage:');
    console.log('  npm run cli <command>');
    console.log('  npm run cli -- <command> [args]');
    console.log('');
  },
};

async function main() {
  const args = process.argv.slice(2);
  const command = args[0] || 'help';

  if (!(command in commands)) {
    console.error(`Unknown command: ${command}`);
    console.error('Run "npm run cli help" to see available commands');
    process.exit(1);
  }

  try {
    await connectDB();
    await commands[command as keyof typeof commands]();
  } catch (error) {
    logger.error('CLI command failed', error as Error);
    process.exit(1);
  } finally {
    await disconnectDB();
  }
}

main();
