import { z } from 'zod';

// Create tag
export const createTagSchema = z.object({
  name: z.string().min(1).max(100),
  slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/),
  description: z.string().max(500).optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  metaJson: z.record(z.unknown()).optional(),
});

export type CreateTagInput = z.infer<typeof createTagSchema>;

// Update tag
export const updateTagSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  metaJson: z.record(z.unknown()).optional(),
});

export type UpdateTagInput = z.infer<typeof updateTagSchema>;

// Assign tag to meme
export const assignTagSchema = z.object({
  memeId: z.string().cuid(),
  tagId: z.string().cuid(),
});

export type AssignTagInput = z.infer<typeof assignTagSchema>;
