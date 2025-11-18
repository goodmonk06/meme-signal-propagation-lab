import { z } from 'zod';

export const relationshipTypeEnum = z.enum([
  'EVOLVED_FROM',
  'VARIANT_OF',
  'INSPIRED_BY',
  'REPLACED_BY',
  'RELATED_TO',
]);

// Create relationship
export const createRelationshipSchema = z.object({
  parentId: z.string().cuid(),
  childId: z.string().cuid(),
  type: relationshipTypeEnum,
  description: z.string().max(500).optional(),
  strength: z.number().min(0).max(1).default(1.0),
});

export type CreateRelationshipInput = z.infer<typeof createRelationshipSchema>;

// Query relationships
export const relationshipQuerySchema = z.object({
  parentId: z.string().cuid().optional(),
  childId: z.string().cuid().optional(),
  type: relationshipTypeEnum.optional(),
  limit: z.coerce.number().min(1).max(100).default(50),
});

export type RelationshipQuery = z.infer<typeof relationshipQuerySchema>;
