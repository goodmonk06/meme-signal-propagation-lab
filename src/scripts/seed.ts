import { prisma, connectDB, disconnectDB } from '../lib/db';
import { logger } from '../lib/logger';

// User personas
const users = [
  {
    externalId: 'user_001',
    username: 'trendsetter_alice',
    displayName: 'Alice the Trendsetter',
    influenceScore: 85,
  },
  {
    externalId: 'user_002',
    username: 'echo_bob',
    displayName: 'Bob the Repeater',
    influenceScore: 45,
  },
  {
    externalId: 'user_003',
    username: 'creative_carol',
    displayName: 'Creative Carol',
    influenceScore: 75,
  },
  {
    externalId: 'user_004',
    username: 'lurker_dave',
    displayName: 'Dave the Lurker',
    influenceScore: 15,
  },
  {
    externalId: 'user_005',
    username: 'crosscom_eve',
    displayName: 'Eve the Cross-Community Influencer',
    influenceScore: 92,
  },
];

// Tags
const tags = [
  { name: 'Greeting', slug: 'greeting', color: '#3B82F6', description: 'Morning/evening greetings' },
  { name: 'Enthusiasm', slug: 'enthusiasm', color: '#10B981', description: 'Expressions of excitement' },
  { name: 'Developer Culture', slug: 'dev-culture', color: '#8B5CF6', description: 'Programming and developer phrases' },
  { name: 'Irony', slug: 'irony', color: '#F59E0B', description: 'Ironic or sarcastic usage' },
  { name: 'Crypto', slug: 'crypto', color: '#EF4444', description: 'Cryptocurrency community phrases' },
  { name: 'Community Bonding', slug: 'bonding', color: '#EC4899', description: 'Phrases that build community connection' },
];

// Enhanced memes
const memes = [
  {
    key: 'gm',
    phrase: 'gm',
    descriptionMarkdown: `# GM (Good Morning)

A popular greeting in crypto and web3 communities. Used regardless of actual time of day.

## Cultural Context
- Often used as a community bonding signal
- Represents positivity and presence
- Evolved into "wagmi" variations

## Evolution
Originally from traditional "good morning", adopted heavily in crypto Twitter around 2020-2021.`,
    status: 'ACTIVE',
    culturalContext: 'crypto greeting',
    sentimentHint: 'positive',
    tags: ['greeting', 'crypto', 'bonding'],
  },
  {
    key: 'gn',
    phrase: 'gn',
    descriptionMarkdown: `# GN (Good Night)

Evening counterpart to GM in crypto communities.`,
    status: 'ACTIVE',
    culturalContext: 'crypto greeting',
    sentimentHint: 'positive',
    tags: ['greeting', 'crypto'],
  },
  {
    key: 'lets-go',
    phrase: "Let's go!",
    descriptionMarkdown: `# Let's Go!

Expression of enthusiasm, momentum, or agreement with a proposal.`,
    status: 'ACTIVE',
    culturalContext: 'universal enthusiasm',
    sentimentHint: 'positive',
    tags: ['enthusiasm'],
  },
  {
    key: 'lfg',
    phrase: 'LFG',
    descriptionMarkdown: `# LFG (Let's F***ing Go)

More intense version of "let's go", common in gaming and crypto communities.`,
    status: 'ACTIVE',
    culturalContext: 'high energy enthusiasm',
    sentimentHint: 'positive',
    tags: ['enthusiasm', 'crypto'],
  },
  {
    key: 'ship-it',
    phrase: 'Ship it',
    descriptionMarkdown: `# Ship It

Developer culture phrase meaning "deploy to production" or "make it happen."`,
    status: 'ACTIVE',
    culturalContext: 'developer culture',
    sentimentHint: 'positive',
    tags: ['dev-culture', 'enthusiasm'],
  },
  {
    key: 'based',
    phrase: 'based',
    descriptionMarkdown: `# Based

Internet slang meaning "authentic," "admirable," or "not caring what others think."`,
    status: 'ACTIVE',
    culturalContext: 'internet authenticity',
    sentimentHint: 'positive',
    tags: ['bonding'],
  },
  {
    key: 'touch-grass',
    phrase: 'touch grass',
    descriptionMarkdown: `# Touch Grass

Suggestion to go outside and reconnect with reality, often used humorously.`,
    status: 'ACTIVE',
    culturalContext: 'digital lifestyle humor',
    sentimentHint: 'ironic',
    tags: ['irony'],
  },
  {
    key: 'wagmi',
    phrase: 'wagmi',
    descriptionMarkdown: `# WAGMI (We're All Gonna Make It)

Crypto community optimism phrase, especially during market downturns.`,
    status: 'ACTIVE',
    culturalContext: 'crypto optimism',
    sentimentHint: 'positive',
    tags: ['crypto', 'bonding', 'enthusiasm'],
  },
  {
    key: 'ngmi',
    phrase: 'ngmi',
    descriptionMarkdown: `# NGMI (Not Gonna Make It)

Opposite of wagmi, used to indicate poor decisions or pessimism.`,
    status: 'ACTIVE',
    culturalContext: 'crypto criticism',
    sentimentHint: 'negative',
    tags: ['crypto', 'irony'],
  },
  {
    key: 'few',
    phrase: 'few',
    descriptionMarkdown: `# Few (Few Understand)

Implies insider knowledge, often used ironically.`,
    status: 'ACTIVE',
    culturalContext: 'crypto gatekeeping',
    sentimentHint: 'ironic',
    tags: ['crypto', 'irony'],
  },
];

// Collections
const collections = [
  {
    name: 'Crypto Greetings',
    slug: 'crypto-greetings',
    description: 'Morning and evening greetings popular in crypto communities',
    visibility: 'PUBLIC',
    memeKeys: ['gm', 'gn'],
  },
  {
    name: 'Enthusiasm Pack',
    slug: 'enthusiasm-pack',
    description: 'Express excitement and momentum',
    visibility: 'PUBLIC',
    memeKeys: ['lets-go', 'lfg', 'ship-it'],
  },
  {
    name: 'Crypto Culture Essentials',
    slug: 'crypto-essentials',
    description: 'Must-know phrases for crypto communities',
    visibility: 'PUBLIC',
    memeKeys: ['gm', 'wagmi', 'ngmi', 'few'],
  },
  {
    name: 'Developer Starter Pack',
    slug: 'dev-starter',
    description: 'Essential developer culture phrases',
    visibility: 'PUBLIC',
    memeKeys: ['ship-it', 'based'],
  },
];

// Meme relationships
const relationships = [
  { parent: 'gm', child: 'gn', type: 'VARIANT_OF', description: 'Evening variant of GM' },
  { parent: 'lets-go', child: 'lfg', type: 'EVOLVED_FROM', description: 'More intense version' },
  { parent: 'wagmi', child: 'ngmi', type: 'RELATED_TO', description: 'Opposite sentiment' },
];

function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function generateVariants(memeKey: string): string[] {
  const variants: Record<string, string[]> = {
    gm: ['gm', 'GM', 'gm!', 'gm 🌞', 'Good morning!', 'gm fren', 'GM everyone', 'gm ser'],
    gn: ['gn', 'GN', 'gn!', 'gn 🌙', 'Good night!', 'gn fren', 'sweet dreams'],
    'lets-go': ["Let's go!", 'LETS GO!', 'lets goooo', "LET'S GOOO 🚀", 'lesgooo'],
    lfg: ['LFG', 'LFG!', 'LFG 🚀', "LET'S FUCKING GO"],
    'ship-it': ['Ship it', 'ship it!', 'SHIP IT 🚀', 'Just ship it', 'shipping now'],
    based: ['based', 'Based', 'BASED', 'so based', 'based take', 'based af'],
    'touch-grass': ['touch grass', 'go touch grass', 'time to touch grass', 'touch grass pls'],
    wagmi: ['wagmi', 'WAGMI', 'wagmi!', 'wagmi 💪', "we're all gonna make it"],
    ngmi: ['ngmi', 'NGMI', 'ngmi bro', "you're ngmi"],
    few: ['few', 'Few', 'few understand', 'FEW'],
  };

  return variants[memeKey] || [memeKey];
}

export async function seed() {
  logger.info('Starting comprehensive database seed...');

  // Clear existing data
  logger.info('Clearing existing data...');
  await prisma.memeMetricSnapshot.deleteMany();
  await prisma.memeOccurrence.deleteMany();
  await prisma.tagAssignment.deleteMany();
  await prisma.collectionMeme.deleteMany();
  await prisma.memeRelationship.deleteMany();
  await prisma.memeCollection.deleteMany();
  await prisma.memeTag.deleteMany();
  await prisma.memeDefinition.deleteMany();
  await prisma.userProfile.deleteMany();

  // Create users
  logger.info('Creating user profiles...');
  const createdUsers = [];
  for (const user of users) {
    const created = await prisma.userProfile.create({ data: user });
    createdUsers.push(created);
    logger.debug(`Created user: ${created.username}`);
  }

  // Create tags
  logger.info('Creating tags...');
  const createdTags = new Map();
  for (const tag of tags) {
    const created = await prisma.memeTag.create({ data: tag });
    createdTags.set(tag.slug, created);
    logger.debug(`Created tag: ${created.name}`);
  }

  // Create memes and assign tags
  logger.info('Creating meme definitions...');
  const createdMemes = new Map();
  for (const meme of memes) {
    const { tags: memeTags, ...memeData } = meme;

    const created = await prisma.memeDefinition.create({
      data: {
        ...memeData,
        seedTs: randomDate(new Date('2023-01-01'), new Date('2023-06-01')),
      },
    });

    createdMemes.set(meme.key, created);

    // Assign tags
    for (const tagSlug of memeTags) {
      const tag = createdTags.get(tagSlug);
      if (tag) {
        await prisma.tagAssignment.create({
          data: {
            memeId: created.id,
            tagId: tag.id,
          },
        });
      }
    }

    logger.debug(`Created meme: ${created.key} with ${memeTags.length} tags`);
  }

  // Create relationships
  logger.info('Creating meme relationships...');
  for (const rel of relationships) {
    const parent = createdMemes.get(rel.parent);
    const child = createdMemes.get(rel.child);

    if (parent && child) {
      await prisma.memeRelationship.create({
        data: {
          parentId: parent.id,
          childId: child.id,
          type: rel.type as any,
          description: rel.description,
        },
      });
      logger.debug(`Created relationship: ${rel.parent} → ${rel.child}`);
    }
  }

  // Create collections
  logger.info('Creating collections...');
  for (const collection of collections) {
    const { memeKeys, ...colData } = collection;

    const created = await prisma.memeCollection.create({
      data: {
        ...colData,
        creatorId: createdUsers[0].id, // Alice creates all collections
      },
    });

    // Add memes to collection
    for (let i = 0; i < memeKeys.length; i++) {
      const meme = createdMemes.get(memeKeys[i]);
      if (meme) {
        await prisma.collectionMeme.create({
          data: {
            collectionId: created.id,
            memeId: meme.id,
            order: i,
          },
        });
      }
    }

    logger.debug(`Created collection: ${created.slug} with ${memeKeys.length} memes`);
  }

  // Generate rich occurrences
  logger.info('Generating occurrences with user personas...');

  const now = new Date();
  const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);

  const communities = ['general', 'random', 'announcements', 'dev', 'trading', 'memes'];
  const sourceTypes = ['chat', 'post', 'video', 'other'];

  // Scenario 1: Viral meme (gm) - high volume, high diversity
  logger.info('Scenario 1: Viral meme (gm)');
  const gmMeme = createdMemes.get('gm');
  if (gmMeme) {
    for (let i = 0; i < 200; i++) {
      const user = createdUsers[Math.floor(Math.random() * createdUsers.length)];
      const variants = generateVariants('gm');
      const variant = variants[Math.floor(Math.random() * variants.length)];

      await prisma.memeOccurrence.create({
        data: {
          memeId: gmMeme.id,
          userId: user.id,
          communityId: communities[Math.floor(Math.random() * communities.length)],
          sourceType: sourceTypes[Math.floor(Math.random() * sourceTypes.length)],
          variantText: variant,
          ts: randomDate(ninetyDaysAgo, now),
          sentiment: 'positive',
          metaJson: {
            authorId: user.externalId,
            reactions: Math.floor(Math.random() * 25),
          },
        },
      });
    }
  }

  // Scenario 2: Echo chamber (few) - low diversity, high repetition
  logger.info('Scenario 2: Echo chamber (few)');
  const fewMeme = createdMemes.get('few');
  if (fewMeme) {
    const powerUser = createdUsers[0]; // Alice dominates
    for (let i = 0; i < 80; i++) {
      await prisma.memeOccurrence.create({
        data: {
          memeId: fewMeme.id,
          userId: powerUser.id,
          communityId: 'trading',
          sourceType: 'chat',
          variantText: i % 10 === 0 ? 'Few understand' : 'few',
          ts: randomDate(ninetyDaysAgo, now),
          sentiment: 'ironic',
          metaJson: {
            authorId: powerUser.externalId,
            reactions: Math.floor(Math.random() * 5),
          },
        },
      });
    }
  }

  // Scenario 3: Organic evolution (lets-go → lfg)
  logger.info('Scenario 3: Organic evolution');
  const letsGoMeme = createdMemes.get('lets-go');
  const lfgMeme = createdMemes.get('lfg');

  if (letsGoMeme && lfgMeme) {
    // Phase 1: lets-go dominates (days 0-30)
    const phase1End = new Date(ninetyDaysAgo.getTime() + 30 * 24 * 60 * 60 * 1000);
    for (let i = 0; i < 50; i++) {
      const user = createdUsers[Math.floor(Math.random() * createdUsers.length)];
      await prisma.memeOccurrence.create({
        data: {
          memeId: letsGoMeme.id,
          userId: user.id,
          communityId: communities[Math.floor(Math.random() * communities.length)],
          sourceType: 'chat',
          variantText: "Let's go!",
          ts: randomDate(ninetyDaysAgo, phase1End),
          sentiment: 'positive',
        },
      });
    }

    // Phase 2: lfg emerges and grows (days 30-90)
    const phase2Start = phase1End;
    for (let i = 0; i < 70; i++) {
      const user = createdUsers[Math.floor(Math.random() * createdUsers.length)];
      await prisma.memeOccurrence.create({
        data: {
          memeId: lfgMeme.id,
          userId: user.id,
          communityId: communities[Math.floor(Math.random() * communities.length)],
          sourceType: 'chat',
          variantText: 'LFG',
          ts: randomDate(phase2Start, now),
          sentiment: 'positive',
        },
      });
    }
  }

  // Scenario 4: Failed campaign (touch-grass) - started strong, faded
  logger.info('Scenario 4: Failed campaign');
  const touchGrassMeme = createdMemes.get('touch-grass');
  if (touchGrassMeme) {
    const campaignStart = new Date(ninetyDaysAgo.getTime() + 60 * 24 * 60 * 60 * 1000);
    const campaignEnd = new Date(campaignStart.getTime() + 10 * 24 * 60 * 60 * 1000);

    // Burst of activity during campaign
    for (let i = 0; i < 30; i++) {
      const user = createdUsers[Math.floor(Math.random() * createdUsers.length)];
      await prisma.memeOccurrence.create({
        data: {
          memeId: touchGrassMeme.id,
          userId: user.id,
          communityId: 'random',
          sourceType: 'post',
          variantText: 'touch grass',
          ts: randomDate(campaignStart, campaignEnd),
          sentiment: 'ironic',
        },
      });
    }

    // Very little after campaign
    for (let i = 0; i < 5; i++) {
      const user = createdUsers[Math.floor(Math.random() * createdUsers.length)];
      await prisma.memeOccurrence.create({
        data: {
          memeId: touchGrassMeme.id,
          userId: user.id,
          communityId: 'random',
          sourceType: 'chat',
          variantText: 'touch grass',
          ts: randomDate(campaignEnd, now),
          sentiment: 'ironic',
        },
      });
    }
  }

  // Moderate occurrences for other memes
  logger.info('Generating moderate occurrences for remaining memes...');
  const moderateMemes = ['gn', 'ship-it', 'based', 'wagmi', 'ngmi'];

  for (const memeKey of moderateMemes) {
    const meme = createdMemes.get(memeKey);
    if (!meme) continue;

    const count = 40 + Math.floor(Math.random() * 40);
    const variants = generateVariants(memeKey);

    for (let i = 0; i < count; i++) {
      const user = createdUsers[Math.floor(Math.random() * createdUsers.length)];
      const variant = variants[Math.floor(Math.random() * variants.length)];

      await prisma.memeOccurrence.create({
        data: {
          memeId: meme.id,
          userId: user.id,
          communityId: communities[Math.floor(Math.random() * communities.length)],
          sourceType: sourceTypes[Math.floor(Math.random() * sourceTypes.length)],
          variantText: variant,
          ts: randomDate(ninetyDaysAgo, now),
          sentiment: meme.sentimentHint,
          metaJson: {
            authorId: user.externalId,
            reactions: Math.floor(Math.random() * 15),
          },
        },
      });
    }
  }

  // Create metric snapshots
  logger.info('Creating metric snapshots...');
  for (const [key, meme] of createdMemes) {
    const occurrences = await prisma.memeOccurrence.findMany({
      where: { memeId: meme.id },
      select: {
        variantText: true,
        userId: true,
      },
    });

    if (occurrences.length === 0) continue;

    const uniqueUsers = new Set(occurrences.filter((o) => o.userId).map((o) => o.userId!)).size;
    const uniqueVariants = new Set(occurrences.map((o) => o.variantText.toLowerCase()));
    const diversityScore = uniqueVariants.size / occurrences.length;

    await prisma.memeMetricSnapshot.create({
      data: {
        memeId: meme.id,
        takenAt: now,
        totalOccurrences: occurrences.length,
        activeMembersCount: uniqueUsers,
        diversityScore,
        metaJson: {
          uniqueVariants: uniqueVariants.size,
          communitiesActive: 6,
        },
      },
    });
  }

  // Summary
  const stats = {
    users: await prisma.userProfile.count(),
    memes: await prisma.memeDefinition.count(),
    tags: await prisma.memeTag.count(),
    collections: await prisma.memeCollection.count(),
    occurrences: await prisma.memeOccurrence.count(),
    relationships: await prisma.memeRelationship.count(),
    snapshots: await prisma.memeMetricSnapshot.count(),
  };

  logger.info('Seed complete!', stats);

  console.log('\n✨ Enhanced seed completed successfully!');
  console.log('\nDatabase populated with:');
  console.log(`  👤 Users: ${stats.users}`);
  console.log(`  📝 Memes: ${stats.memes}`);
  console.log(`  🏷️  Tags: ${stats.tags}`);
  console.log(`  📚 Collections: ${stats.collections}`);
  console.log(`  📊 Occurrences: ${stats.occurrences}`);
  console.log(`  🔗 Relationships: ${stats.relationships}`);
  console.log(`  📈 Metric Snapshots: ${stats.snapshots}`);
  console.log('\nScenarios included:');
  console.log('  1. Viral meme (gm) - high volume, high diversity');
  console.log('  2. Echo chamber (few) - low diversity, power user dominated');
  console.log('  3. Organic evolution (lets-go → lfg) - natural progression');
  console.log('  4. Failed campaign (touch-grass) - burst then fade');
  console.log('');
}

async function main() {
  try {
    await connectDB();
    await seed();
  } catch (error) {
    logger.error('Seed failed', error as Error);
    process.exit(1);
  } finally {
    await disconnectDB();
  }
}

if (require.main === module) {
  main();
}
