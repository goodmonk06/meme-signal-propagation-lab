import { z } from 'zod';

export const memeVisibilityEnum = z.enum(['PUBLIC', 'PRIVATE', 'COMMUNITY']);

// Create collection
export const createCollectionSchema = z.object({
  name: z.string().min(1).max(200),
  slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/),
  description: z.string().max(2000).optional(),
  creatorId: z.string().optional(),
  visibility: memeVisibilityEnum.default('PUBLIC'),
  metaJson: z.record(z.unknown()).optional(),
});

export type CreateCollectionInput = z.infer<typeof createCollectionSchema>;

// Update collection
export const updateCollectionSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).optional(),
  visibility: memeVisibilityEnum.optional(),
  metaJson: z.record(z.unknown()).optional(),
});

export type UpdateCollectionInput = z.infer<typeof updateCollectionSchema>;

// Add meme to collection
export const addMemeToCollectionSchema = z.object({
  memeId: z.string().cuid(),
  order: z.number().int().min(0).default(0),
  notes: z.string().max(500).optional(),
});

export type AddMemeToCollectionInput = z.infer<typeof addMemeToCollectionSchema>;

// Query collections
export const collectionQuerySchema = z.object({
  creatorId: z.string().optional(),
  visibility: memeVisibilityEnum.optional(),
  limit: z.coerce.number().min(1).max(100).default(20),
  offset: z.coerce.number().min(0).default(0),
});

export type CollectionQuery = z.infer<typeof collectionQuerySchema>;
