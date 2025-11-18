import { prisma, connectDB, disconnectDB } from '../lib/db';

const sampleMemes = [
  {
    key: 'gm',
    phrase: 'gm',
    descriptionMarkdown: `
# GM (Good Morning)

A popular greeting in crypto and web3 communities. Used regardless of actual time of day.

## Cultural Context
- Often used as a community bonding signal
- Represents positivity and presence
- Evolved into "wagmi" variations
    `,
    seedTs: new Date('2023-01-01'),
  },
  {
    key: 'lets-go',
    phrase: "Let's go!",
    descriptionMarkdown: `
# Let's Go

Expression of enthusiasm, momentum, or agreement with a proposal.

## Usage Patterns
- Response to positive announcements
- Rally cry for group action
- General hype building
    `,
    seedTs: new Date('2023-02-15'),
  },
  {
    key: 'ship-it',
    phrase: 'Ship it',
    descriptionMarkdown: `
# Ship It

Developer culture phrase meaning "deploy to production" or "make it happen."

## Evolution
- From literal software shipping
- Now used for any "get it done" context
- Often paired with rocket emoji 🚀
    `,
    seedTs: new Date('2023-03-10'),
  },
  {
    key: 'based',
    phrase: 'based',
    descriptionMarkdown: `
# Based

Internet slang meaning "authentic," "admirable," or "not caring what others think."

## Origins
- Popularized by rapper Lil B
- Spread through various online communities
- Often used to show approval of unconventional opinions
    `,
    seedTs: new Date('2023-01-20'),
  },
  {
    key: 'touch-grass',
    phrase: 'touch grass',
    descriptionMarkdown: `
# Touch Grass

Suggestion to go outside and reconnect with reality, often used humorously.

## Context
- Implies someone is too online
- Self-deprecating humor about screen time
- Community in-joke about digital lifestyle
    `,
    seedTs: new Date('2023-04-05'),
  },
];

// Helper to generate random timestamps within a range
function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

// Helper to generate realistic occurrences
function generateOccurrences(memeId: string, memeKey: string, count: number) {
  const now = new Date();
  const threeMonthsAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);

  const variants: Record<string, string[]> = {
    gm: ['gm', 'GM', 'gm!', 'gm 🌞', 'Good morning!', 'gm fren', 'GM everyone'],
    'lets-go': [
      "Let's go!",
      'LETS GO!',
      'lets goooo',
      "LET'S GOOO 🚀",
      'lfg',
      "let's fucking go",
      'lesgooo',
    ],
    'ship-it': [
      'Ship it',
      'ship it!',
      'SHIP IT 🚀',
      'Just ship it',
      'Time to ship',
      'shipping now',
      'Ship it and iterate',
    ],
    based: ['based', 'Based', 'BASED', 'so based', 'based take', 'based af', 'extremely based'],
    'touch-grass': [
      'touch grass',
      'go touch grass',
      'time to touch grass',
      'touch grass pls',
      'need to touch grass',
      "y'all need to touch grass",
    ],
  };

  const sourceTypes = ['chat', 'post', 'video', 'other'];
  const communities = [
    'dev-general',
    'random',
    'announcements',
    'product',
    'community',
    'off-topic',
  ];

  const occurrences = [];
  const variantList = variants[memeKey] || [memeKey];

  for (let i = 0; i < count; i++) {
    const variant = variantList[Math.floor(Math.random() * variantList.length)];
    const sourceType = sourceTypes[Math.floor(Math.random() * sourceTypes.length)];
    const community = communities[Math.floor(Math.random() * communities.length)];

    occurrences.push({
      memeId,
      communityId: community,
      sourceType,
      sourceRef: `https://example.com/${sourceType}/${Math.floor(Math.random() * 10000)}`,
      variantText: variant,
      ts: randomDate(threeMonthsAgo, now),
      metaJson: {
        authorId: `user_${Math.floor(Math.random() * 50)}`,
        reactions: Math.floor(Math.random() * 20),
        replies: Math.floor(Math.random() * 5),
      },
    });
  }

  return occurrences;
}

async function seed() {
  console.log('🌱 Starting database seed...');

  // Clear existing data
  console.log('🧹 Clearing existing data...');
  await prisma.memeMetricSnapshot.deleteMany();
  await prisma.memeOccurrence.deleteMany();
  await prisma.memeDefinition.deleteMany();

  // Create meme definitions
  console.log('📝 Creating meme definitions...');
  const createdMemes = [];

  for (const meme of sampleMemes) {
    const created = await prisma.memeDefinition.create({
      data: meme,
    });
    createdMemes.push(created);
    console.log(`  ✅ Created meme: ${created.key}`);
  }

  // Create occurrences for each meme
  console.log('\n📊 Creating meme occurrences...');
  const occurrenceCounts: Record<string, number> = {
    gm: 150,
    'lets-go': 80,
    'ship-it': 120,
    based: 95,
    'touch-grass': 60,
  };

  for (const meme of createdMemes) {
    const count = occurrenceCounts[meme.key] || 50;
    const occurrences = generateOccurrences(meme.id, meme.key, count);

    await prisma.memeOccurrence.createMany({
      data: occurrences,
    });

    console.log(`  ✅ Created ${count} occurrences for: ${meme.key}`);
  }

  // Create initial metric snapshots
  console.log('\n📈 Creating initial metric snapshots...');

  for (const meme of createdMemes) {
    const occurrences = await prisma.memeOccurrence.findMany({
      where: { memeId: meme.id },
      select: {
        variantText: true,
        metaJson: true,
      },
    });

    const uniqueMembers = new Set<string>();
    occurrences.forEach((occ) => {
      const meta = occ.metaJson as any;
      if (meta?.authorId) uniqueMembers.add(meta.authorId);
    });

    const uniqueVariants = new Set(occurrences.map((o) => o.variantText.toLowerCase()));
    const diversityScore = occurrences.length > 0 ? uniqueVariants.size / occurrences.length : 0;

    await prisma.memeMetricSnapshot.create({
      data: {
        memeId: meme.id,
        takenAt: new Date(),
        totalOccurrences: occurrences.length,
        activeMembersCount: uniqueMembers.size,
        diversityScore,
        metaJson: {
          uniqueVariants: uniqueVariants.size,
          communitiesActive: 6,
        },
      },
    });

    console.log(
      `  ✅ Created snapshot for ${meme.key}: ${occurrences.length} occurrences, ${uniqueMembers.size} members, diversity ${diversityScore.toFixed(3)}`
    );
  }

  console.log('\n✨ Seed completed successfully!');
  console.log('\nSummary:');
  console.log(`  Memes: ${createdMemes.length}`);
  const totalOccurrences = await prisma.memeOccurrence.count();
  console.log(`  Occurrences: ${totalOccurrences}`);
  const totalSnapshots = await prisma.memeMetricSnapshot.count();
  console.log(`  Metric Snapshots: ${totalSnapshots}`);
}

async function main() {
  try {
    await connectDB();
    await seed();
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  } finally {
    await disconnectDB();
  }
}

main();
