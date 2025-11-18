import { z } from 'zod';

// Source types for meme occurrences
export const sourceTypeEnum = z.enum(['chat', 'post', 'video', 'other']);

// Schema for creating a new meme definition
export const createMemeDefinitionSchema = z.object({
  key: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/),
  phrase: z.string().min(1).max(500),
  descriptionMarkdown: z.string().optional(),
  metaJson: z.record(z.unknown()).optional(),
});

export type CreateMemeDefinitionInput = z.infer<typeof createMemeDefinitionSchema>;

// Schema for updating a meme definition
export const updateMemeDefinitionSchema = z.object({
  phrase: z.string().min(1).max(500).optional(),
  descriptionMarkdown: z.string().optional(),
  metaJson: z.record(z.unknown()).optional(),
});

export type UpdateMemeDefinitionInput = z.infer<typeof updateMemeDefinitionSchema>;

// Schema for creating a meme occurrence
export const createMemeOccurrenceSchema = z.object({
  memeId: z.string().cuid().optional(),
  memeKey: z.string().optional(),
  communityId: z.string().optional(),
  sourceType: sourceTypeEnum,
  sourceRef: z.string().optional(),
  variantText: z.string().min(1).max(2000),
  metaJson: z.record(z.unknown()).optional(),
  ts: z.string().datetime().optional(),
}).refine(
  (data) => data.memeId || data.memeKey,
  {
    message: 'Either memeId or memeKey must be provided',
  }
);

export type CreateMemeOccurrenceInput = z.infer<typeof createMemeOccurrenceSchema>;

// Query params for filtering
export const memeOccurrenceQuerySchema = z.object({
  memeId: z.string().optional(),
  communityId: z.string().optional(),
  sourceType: sourceTypeEnum.optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  limit: z.coerce.number().min(1).max(1000).default(100),
  offset: z.coerce.number().min(0).default(0),
});

export type MemeOccurrenceQuery = z.infer<typeof memeOccurrenceQuerySchema>;

// Metrics query
export const metricsQuerySchema = z.object({
  memeId: z.string(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  limit: z.coerce.number().min(1).max(100).default(30),
});

export type MetricsQuery = z.infer<typeof metricsQuerySchema>;
