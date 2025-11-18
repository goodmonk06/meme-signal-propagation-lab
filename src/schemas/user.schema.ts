import { z } from 'zod';

// Create user profile
export const createUserProfileSchema = z.object({
  externalId: z.string().optional(),
  username: z.string().min(1).max(100).optional(),
  displayName: z.string().max(200).optional(),
  metaJson: z.record(z.unknown()).optional(),
});

export type CreateUserProfileInput = z.infer<typeof createUserProfileSchema>;

// Update user profile
export const updateUserProfileSchema = z.object({
  username: z.string().min(1).max(100).optional(),
  displayName: z.string().max(200).optional(),
  influenceScore: z.number().min(0).max(100).optional(),
  metaJson: z.record(z.unknown()).optional(),
});

export type UpdateUserProfileInput = z.infer<typeof updateUserProfileSchema>;

// User activity query
export const userActivityQuerySchema = z.object({
  userId: z.string().cuid(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  limit: z.coerce.number().min(1).max(1000).default(100),
  offset: z.coerce.number().min(0).default(0),
});

export type UserActivityQuery = z.infer<typeof userActivityQuerySchema>;
