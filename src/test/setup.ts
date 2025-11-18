import { prisma } from '../lib/db';

export async function clearDatabase() {
  await prisma.memeMetricSnapshot.deleteMany();
  await prisma.memeOccurrence.deleteMany();
  await prisma.memeDefinition.deleteMany();
}

export async function createTestMeme() {
  return await prisma.memeDefinition.create({
    data: {
      key: 'test-meme',
      phrase: 'Test Meme',
      descriptionMarkdown: 'A test meme for testing',
      metaJson: { test: true },
    },
  });
}

export async function createTestOccurrence(memeId: string, overrides = {}) {
  return await prisma.memeOccurrence.create({
    data: {
      memeId,
      sourceType: 'chat',
      variantText: 'Test variant',
      communityId: 'test-community',
      ...overrides,
    },
  });
}
